# Kubernetes Rolling Update and Rollback Strategy

## Project Overview

This project demonstrates how Kubernetes updates an application without intentionally taking all existing replicas offline.

We deploy Version 1 (V1), upgrade to Version 2 (V2) using the RollingUpdate strategy, verify the new version, and then perform a rollback to restore V1.

### Application Details

| Component | Configuration |
|---|---|
| Application | Kubernetes Deployment Strategies |
| Container Port | 3000 |
| Initial Version | 1.0.0 |
| Upgrade Version | 2.0.0 |
| Replicas | 3 |
| Deployment Strategy | RollingUpdate |
| Service Type | ClusterIP |

## 1. Initial Deployment - Version 1.0.0

Deploy the application and Service:

```bash
kubectl apply -f deployment.yaml
kubectl apply -f service.yaml
```

Verify the Deployment, Pods, and Service:

```bash
kubectl get deployments
kubectl get pods -l app=rolling-update-demo -o wide
kubectl get services
```

Check rollout status:

```bash
kubectl rollout status deployment/rolling-update-demo
```

### How RollingUpdate Works

The Deployment uses the following configuration:

```yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxSurge: 1
    maxUnavailable: 0
```

- **maxSurge: 1** — Kubernetes can create one additional Pod above the desired replica count during the update.
- **maxUnavailable: 0** — Kubernetes must maintain the desired number of available replicas during the update.

With three replicas, Kubernetes can temporarily run four Pods while replacing old Pods with new ones.

Readiness probes help Kubernetes determine whether a new Pod is ready to receive traffic before proceeding with the replacement.

## 2. Verify the Initial Application

Check the Pods:

```bash
kubectl get pods -o wide
```

Check the Deployment:

```bash
kubectl get deployment rolling-update-demo
```

Inspect the rollout history:

```bash
kubectl rollout history deployment/rolling-update-demo
```

The initial application version is 1.0.0.

## 3. Upgrade to Version 2.0.0

Edit the Deployment manifest:

```bash
vi deployment.yaml
```

Change the container image:

```yaml
image: irfanahmadbhat/k8s-deployment-demo:v2
```

Update the environment variable:

```yaml
- name: APP_VERSION
  value: "2.0.0"
```

Keep the RollingUpdate strategy unchanged.

Apply the updated manifest:

```bash
kubectl apply -f deployment.yaml
```

Monitor the rollout:

```bash
kubectl rollout status deployment/rolling-update-demo
kubectl get pods -o wide
```

Inspect the ReplicaSets:

```bash
kubectl get replicasets
```

Inspect rollout history:

```bash
kubectl rollout history deployment/rolling-update-demo
```

### What Happens During the Upgrade?

1. Kubernetes creates a new ReplicaSet for V2.
2. New V2 Pods are created.
3. Readiness probes check whether the new Pods are ready.
4. Old V1 Pods are gradually terminated as replacements become available.
5. The new ReplicaSet reaches the desired replica count.

The Deployment controller manages this process automatically.

## 4. Verify Version 2.0.0

Check the running Pods:

```bash
kubectl get pods -o wide
```

Check Deployment status:

```bash
kubectl get deployment rolling-update-demo
```

Verify application health and version through the Service using a temporary test Pod:

```bash
kubectl run curl-test \
  --image=curlimages/curl:latest \
  --restart=Never \
  --command -- sleep 3600
```

Check the application version:

```bash
kubectl exec curl-test -- \
  curl -s http://rolling-update-service/version
```

Expected response:

```json
{
  "application": "Kubernetes Deployment Strategies",
  "version": "2.0.0"
}
```

Delete the temporary test Pod:

```bash
kubectl delete pod curl-test
```

## 5. Rollback to Version 1.0.0

If the new application version causes problems, Kubernetes allows us to return to a previous Deployment revision.

Execute:

```bash
kubectl rollout undo deployment/rolling-update-demo
```

Monitor the rollback:

```bash
kubectl rollout status deployment/rolling-update-demo
```

Verify the Pods:

```bash
kubectl get pods -o wide
```

Inspect the ReplicaSets:

```bash
kubectl get replicasets
```

Inspect rollout history:

```bash
kubectl rollout history deployment/rolling-update-demo
```

### How Rollback Works

Kubernetes retains previous ReplicaSets according to the Deployment's `revisionHistoryLimit`.

During rollback:

1. Kubernetes identifies the previous Deployment revision.
2. It restores the previous Pod template.
3. The V2 ReplicaSet is scaled down.
4. The V1 ReplicaSet is scaled back up.
5. The Deployment returns to the previous application version.

In this experiment, three V1 Pods were successfully restored.

### Important: Synchronize the Local Manifest

After performing a rollback with `kubectl rollout undo`, update the local `deployment.yaml` to match the restored V1 configuration:

```yaml
image: irfanahmadbhat/k8s-deployment-demo:v1
```

```yaml
- name: APP_VERSION
  value: "1.0.0"
```

Do not apply a manifest that still specifies V2, because that would trigger another upgrade.

## 6. Final Verification

Verify the Deployment:

```bash
kubectl get deployment rolling-update-demo
```

Verify rollout status:

```bash
kubectl rollout status deployment/rolling-update-demo
```

Verify ReplicaSets:

```bash
kubectl get replicasets
```

Verify revision history:

```bash
kubectl rollout history deployment/rolling-update-demo
```

Expected final state:

- Three V1 Pods running.
- V1 ReplicaSet has three desired and ready replicas.
- V2 ReplicaSet has zero active replicas.
- Deployment rollout is successful.
- Application version is 1.0.0.

## 7. Cleanup

When the demonstration is complete, remove the application resources:

```bash
kubectl delete -f service.yaml
kubectl delete -f deployment.yaml
```

Stop any running port-forward process with `Ctrl+C`.

Remove the temporary EC2 security group inbound rule for port 8085 if it is no longer needed.

**Note:** Deleting the Deployment and Service does not delete the EKS cluster or its worker nodes. Remove the EKS infrastructure separately when the lab is no longer needed to avoid ongoing AWS charges.

## Conclusion

This project demonstrates Kubernetes Rolling Updates, readiness-based Pod replacement, Deployment revision history, ReplicaSet management, and rollback operations.

The experiment successfully upgraded the application from V1 (1.0.0) to V2 (2.0.0) and restored V1 using `kubectl rollout undo`.
