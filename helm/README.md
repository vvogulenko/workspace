# Local Kubernetes with Helm

Install [kind](https://kind.sigs.k8s.io/docs/user/quick-start/), [kubectl](https://kubernetes.io/docs/tasks/tools/), and [Helm 4](https://helm.sh/docs/intro/install/). Start Docker. Run the following commands from the repository root.

## Create the cluster and load the images

```powershell
docker build -t workspace-frontend:kind frontend
docker build -t workspace-backend:kind backend
kind create cluster --name workspace-lab --wait 3m
kind load docker-image workspace-frontend:kind workspace-backend:kind --name workspace-lab
```

## Install the release

Create `.env.kind` with three distinct, unquoted passwords. This file is ignored by Git.

```dotenv
POSTGRES_PASSWORD=
POSTGRES_APP_PASSWORD=
POSTGRES_MIGRATION_PASSWORD=
```

```powershell
kubectl --context kind-workspace-lab create namespace workspace
kubectl --context kind-workspace-lab -n workspace create secret generic workspace-db --from-env-file=.env.kind
helm lint helm/workspace --strict --set-file postgres.initScript=backend/postgres-roles.sh
helm upgrade --install workspace helm/workspace --kube-context kind-workspace-lab --namespace workspace --set-file postgres.initScript=backend/postgres-roles.sh --wait --timeout 5m
kubectl --context kind-workspace-lab -n workspace port-forward service/workspace-frontend 8082:8080
```

The cluster pulls PostgreSQL on the first install. Open [localhost:8082](http://127.0.0.1:8082/) while port-forwarding runs. Use that URL for [Playwright](../e2e/README.md).

When upgrading an existing release with the renamed chart, keep its release name, namespace, and PostgreSQL settings. Supply the existing values for `postgres.database`, `postgres.bootstrapUser`, `postgres.appUser`, `postgres.migrationUser`, and `postgres.secretName` so the chart reconnects to the retained claim.

## Use a new build

Load images with a new tag. Run the same `helm upgrade --install` command with `--set-string frontend.image=workspace-frontend:<tag> --set-string backend.image=workspace-backend:<tag>`.

For a CI build, take `workspace-images.tar` from the same revision as the chart. Run `kind load image-archive workspace-images.tar --name workspace-lab` and use the SHA from the artifact as the tag.

## Stop

Press Ctrl+C to stop port-forwarding. Run `helm uninstall workspace --kube-context kind-workspace-lab --namespace workspace` to remove the release and keep the database claim. Reuse the same release name, namespace, and Secret to reconnect it.

Run `kind delete cluster --name workspace-lab` when you want to remove the cluster and its local PostgreSQL data.
