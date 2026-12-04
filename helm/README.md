# Local Kubernetes with Helm

Install [kind](https://kind.sigs.k8s.io/docs/user/quick-start/), [kubectl](https://kubernetes.io/docs/tasks/tools/), and [Helm 4](https://helm.sh/docs/intro/install/). Start Docker. Run the following commands from the repository root.

## Create the cluster and load the images

```powershell
docker build -t starter-frontend:kind frontend
docker build -t starter-backend:kind backend
kind create cluster --name starter-lab --wait 3m
kind load docker-image starter-frontend:kind starter-backend:kind --name starter-lab
```

## Install the release

Create `.env.kind` with three distinct, unquoted passwords. This file is ignored by Git.

```dotenv
POSTGRES_PASSWORD=
POSTGRES_APP_PASSWORD=
POSTGRES_MIGRATION_PASSWORD=
```

```powershell
kubectl --context kind-starter-lab create namespace starter
kubectl --context kind-starter-lab -n starter create secret generic starter-db --from-env-file=.env.kind
helm lint helm/starter --strict --set-file postgres.initScript=backend/postgres-roles.sh
helm upgrade --install starter helm/starter --kube-context kind-starter-lab --namespace starter --set-file postgres.initScript=backend/postgres-roles.sh --wait --timeout 5m
kubectl --context kind-starter-lab -n starter port-forward service/starter-frontend 8082:8080
```

The cluster pulls PostgreSQL on the first install. Open [localhost:8082](http://127.0.0.1:8082/) while port-forwarding runs. Use that URL for [Playwright](../e2e/README.md).

## Use a new build

Load images with a new tag. Run the same `helm upgrade --install` command with `--set-string frontend.image=starter-frontend:<tag> --set-string backend.image=starter-backend:<tag>`.

For a CI build, take `starter-images.tar` from the same revision as the chart. Run `kind load image-archive starter-images.tar --name starter-lab` and use the SHA from the artifact as the tag.

## Stop

Press Ctrl+C to stop port-forwarding. Run `helm uninstall starter --kube-context kind-starter-lab --namespace starter` to remove the release and keep the database claim. Reuse the same release name, namespace, and Secret to reconnect it.

Run `kind delete cluster --name starter-lab` when you want to remove the cluster and its local PostgreSQL data.
