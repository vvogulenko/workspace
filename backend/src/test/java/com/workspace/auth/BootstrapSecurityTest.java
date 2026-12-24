package com.workspace.auth;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

import jakarta.servlet.Filter;
import jakarta.servlet.http.Cookie;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import tools.jackson.databind.ObjectMapper;

@SpringJUnitWebConfig
@TestPropertySource(properties = "server.servlet.session.cookie.secure=true")
class BootstrapSecurityTest {
  private static final String BOOT = "/api/v1/bootstrap";
  private static final String LOGIN = "/api/v1/auth/login";
  private static final String HEADER = "X-XSRF-TOKEN";
  private static final String EMAIL = "employee@example.test";
  private static final String BODY =
      "{\"email\":\"employee@example.test\",\"password\":\"passphrase!\"}";

  @Configuration(proxyBeanMethods = false)
  @EnableWebMvc
  @EnableWebSecurity
  @Import({
    SecurityConfiguration.class,
    AuthController.class,
    WorkspaceUserDetailsService.class,
    AuthProblems.class,
    ObjectMapper.class,
    Probe.class
  })
  static class Config {}

  @RestController
  static class Probe {
    @PostMapping("/api/v1/probe")
    void mutate() {}
  }

  @MockitoBean UserAccountRepository accounts;
  @MockitoBean AccountRegistration registration;
  @Autowired ObjectMapper mapper;
  private MockMvc mvc;

  @BeforeEach
  void setup(@Autowired WebApplicationContext context) {
    mvc =
        MockMvcBuilders.webAppContextSetup(context)
            .addFilters(context.getBean("springSecurityFilterChain", Filter.class))
            .build();
  }

  private MockHttpServletResponse send(MockHttpServletRequestBuilder request, int status)
      throws Exception {
    var response = mvc.perform(request.secure(true)).andReturn().getResponse();
    assertEquals(status, response.getStatus());
    return response;
  }

  private Cookie effectiveCookie(MockHttpServletResponse response) {
    Cookie last = null;
    for (Cookie cookie : response.getCookies()) {
      if ("XSRF-TOKEN".equals(cookie.getName())) last = cookie;
    }
    assertNotNull(last);
    assertFalse(last.getValue().isBlank());
    assertNotEquals(0, last.getMaxAge());
    assertTrue(last.getSecure());
    assertFalse(last.isHttpOnly());
    assertEquals("/", last.getPath());
    assertEquals("Lax", last.getAttribute("SameSite"));
    return last;
  }

  @Test
  void anonymousBootstrapDoesNotCreateSessionOrRotateExistingCookie() throws Exception {
    var result = mvc.perform(get(BOOT).secure(true)).andReturn();
    assertNull(result.getRequest().getSession(false));
    var response = result.getResponse();
    assertEquals(200, response.getStatus());
    assertEquals("no-store", response.getHeader("Cache-Control"));
    assertEquals(
        mapper.readTree("{\"user\":null}"), mapper.readTree(response.getContentAsString()));
    var token = effectiveCookie(response);
    assertNull(send(get(BOOT).cookie(token), 200).getCookie("XSRF-TOKEN"));
    assertNull(send(get(BOOT).cookie(new Cookie("SESSION", "expired")), 200).getCookie("SESSION"));
    verifyNoInteractions(accounts);
  }

  private void rejected(MockHttpServletRequestBuilder request) throws Exception {
    var response = send(request, 403);
    assertEquals("application/problem+json", response.getContentType());
    var problem = mapper.readTree(response.getContentAsString());
    assertEquals("urn:workspace:problem:invalid-csrf-token", problem.get("type").asString());
    assertEquals(403, problem.get("status").asInt());
  }

  @Test
  void publicPostsStillRequireMatchingHeaderAndCookie() throws Exception {
    var token = effectiveCookie(send(get(BOOT), 200));
    for (String path : new String[] {LOGIN, "/api/v1/auth/register"}) {
      rejected(post(path));
      rejected(post(path).header(HEADER, "wrong"));
      rejected(post(path).cookie(token));
      rejected(post(path).cookie(token).header(HEADER, "wrong"));
      send(
          post(path)
              .cookie(token)
              .header(HEADER, token.getValue())
              .contentType(MediaType.APPLICATION_JSON)
              .content("{}"),
          400);
    }
    verifyNoInteractions(registration);
  }

  private MockHttpServletRequestBuilder login(Cookie token) {
    return post(LOGIN)
        .cookie(token)
        .header(HEADER, token.getValue())
        .contentType(MediaType.APPLICATION_JSON);
  }

  @Test
  void loginRotatesSessionAndTokenBeforeNextMutation() throws Exception {
    var account = mock(UserAccount.class);
    when(account.getId()).thenReturn(UUID.randomUUID());
    when(account.getEmail()).thenReturn(EMAIL);
    when(account.getFullName()).thenReturn("Test User");
    when(account.getRole()).thenReturn(UserAccount.Role.EMPLOYEE);
    when(account.getStatus()).thenReturn(UserAccount.Status.ACTIVE);
    when(account.getPasswordHash())
        .thenReturn(new SecurityConfiguration().passwordEncoder().encode("passphrase!"));
    when(accounts.findByEmail(EMAIL)).thenReturn(Optional.of(account));
    var first = effectiveCookie(send(get(BOOT), 200));
    var failure = send(login(first).content(BODY.replace("passphrase!", "incorrect")), 401);
    assertNull(failure.getCookie("XSRF-TOKEN"));
    var session = new MockHttpSession();
    String original = session.getId();
    var response =
        send(
            login(first)
                .session(session)
                .with(
                    request -> {
                      request.setRequestedSessionId(original);
                      request.setRequestedSessionIdValid(true);
                      return request;
                    })
                .content(BODY),
            200);
    assertNotEquals(original, session.getId());
    var second = effectiveCookie(response);
    assertNotEquals(first.getValue(), second.getValue());
    send(
        post("/api/v1/probe").session(session).cookie(second).header(HEADER, second.getValue()),
        200);
    rejected(
        post("/api/v1/probe").session(session).cookie(second).header(HEADER, first.getValue()));
    var restored = send(get(BOOT).session(session).cookie(second), 200);
    var user = mapper.readTree(restored.getContentAsString()).get("user");
    assertEquals(mapper.readTree(response.getContentAsString()), user);
    assertEquals(5, user.size());
    assertEquals(EMAIL, user.get("email").asString());
    when(account.getStatus()).thenReturn(UserAccount.Status.DISABLED);
    assertTrue(
        mapper
            .readTree(send(get(BOOT).session(session), 200).getContentAsString())
            .get("user")
            .isNull());
    assertTrue(session.isInvalid());
  }
}
