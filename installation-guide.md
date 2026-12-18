# Installation Guide – Advanced Kubernetes Deployment Strategies on AWS EKS

This guide explains how to prepare an Amazon EKS environment and deploy the three Kubernetes strategies implemented in this repository:

1. Rolling Update
2. Blue-Green Deployment
3. Canary Deployment

Each strategy uses Kubernetes Deployments and Services to manage application versions, route traffic, verify deployments, and perform rollbacks.

---

## 1. Prerequisites

Before starting, ensure you have:

- An AWS account with permission to access Amazon EKS.
- An existing Amazon EKS cluster.
- At least two Ready worker nodes.
- An Ubuntu EC2 instance or another Linux administration machine.
- AWS CLI installed and configured.
- kubectl installed.
- Docker installed.
- A Docker Hub account.
- Access to the application images used in this project.

### Application images

The project uses the following Docker Hub images:

| Purpose | Docker image |
|---|---|
| Rolling Update V1 | `irfanahmadbhat/k8s-deployment-demo:v1` |
| Blue-Green Blue V1 | `irfanahmadbhat/k8s-deployment-demo:v1` |
| Blue-Green Green V2 | `irfanahmadbhat/k8s-deployment-demo:v2` |
| Canary Stable V1 | `irfanahmadbhat/k8s-deployment-demo:v1-canary` |
| Canary Release V2 | `irfanahmadbhat/k8s-deployment-demo:v2-canary` |

These images must be available in Docker Hub before deployment.

---

## 2. Verify Required Tools

Check the installed versions:

```bash
aws --version
kubectl version --client
docker --version
```

Configure AWS CLI credentials using your authorized AWS authentication method.

Verify the AWS identity:

```bash
aws sts get-caller-identity
```

---

## 3. Connect to Amazon EKS

Update kubeconfig with your EKS cluster details:

```bash
aws eks update-kubeconfig \
  --region ap-south-1 \
  --name advanced-k8s-cluster
```

Verify cluster connectivity:

```bash
kubectl cluster-info
kubectl get nodes -o wide
```

Confirm that the worker nodes show `Ready`.

Check the active Kubernetes context:

```bash
kubectl config current-context
```

---

## 4. Clone the Project Repository

Clone the repository:

```bash
git clone https://github.com/Irfan-devops1/Advanced-Kubernetes-Deployment-Strategies.git
```

Navigate to the project directory:

```bash
cd Advanced-Kubernetes-Deployment-Strategies
```

Verify the project files:

```bash
ls
ls kubernetes/
```

The Kubernetes manifests are organized into separate directories for each deployment strategy.

---

# 5. Rolling Update Deployment

Rolling Update gradually replaces existing application Pods with the new version.

### Step 1: Deploy the initial V1 application

```bash
kubectl apply -f kubernetes/rolling-update/
```

### Step 2: Verify the deployment

```bash
kubectl get deployments
kubectl get pods -o wide
kubectl get services
```

### Step 3: Check rollout status

```bash
kubectl rollout status deployment/rolling-update-demo
kubectl rollout history deployment/rolling-update-demo
```

### Step 4: Upgrade from V1 to V2

Update the application image:

```bash
kubectl set image deployment/rolling-update-demo \
  application=irfanahmadbhat/k8s-deployment-demo:v2
```

Monitor the rollout:

```bash
kubectl rollout status deployment/rolling-update-demo
kubectl rollout history deployment/rolling-update-demo
kubectl get pods -w
```

### Step 5: Verify the new version

```bash
kubectl get deployment rolling-update-demo
kubectl describe deployment rolling-update-demo
```

### Step 6: Rollback

Return to the previous deployment revision:

```bash
kubectl rollout undo deployment/rolling-update-demo
```

Verify rollback:

```bash
kubectl rollout status deployment/rolling-update-demo
kubectl get pods
kubectl rollout history deployment/rolling-update-demo
```

---

# 6. Blue-Green Deployment

Blue-Green Deployment maintains two separate application environments. A Kubernetes Service selector determines which version receives production traffic.

### Step 1: Deploy the Blue environment

```bash
kubectl apply -f kubernetes/blue-green/blue-deployment.yaml
```

### Step 2: Create the production Service

```bash
kubectl apply -f kubernetes/blue-green/service.yaml
```

### Step 3: Verify Blue deployment

```bash
kubectl get deployments
kubectl get pods --show-labels
kubectl get services
kubectl get endpoints blue-green-service
```

The Service initially selects:

```yaml
selector:
  app: blue-green-demo
  version: blue
```

### Step 4: Deploy the Green environment

```bash
kubectl apply -f kubernetes/blue-green/green-deployment.yaml
```

Verify both environments:

```bash
kubectl get deployments
kubectl get pods --show-labels
```

### Step 5: Switch production traffic to Green

Update the Service selector:

```bash
kubectl patch service blue-green-service \
  -p '{"spec":{"selector":{"app":"blue-green-demo","version":"green"}}}'
```

Verify the traffic switch:

```bash
kubectl get service blue-green-service -o yaml
kubectl get endpoints blue-green-service
```

### Step 6: Rollback to Blue

Switch the Service selector back:

```bash
kubectl patch service blue-green-service \
  -p '{"spec":{"selector":{"app":"blue-green-demo","version":"blue"}}}'
```

Verify rollback:

```bash
kubectl get service blue-green-service -o yaml
kubectl get endpoints blue-green-service
kubectl get pods
```

---

# 7. Canary Deployment

Canary Deployment gradually introduces a new application version alongside the stable version. In this project, traffic distribution is controlled by scaling the Stable and Canary Deployments.

### Step 1: Deploy Stable V1

```bash
kubectl apply -f kubernetes/canary/stable-deployment.yaml
```

### Step 2: Deploy Canary V2

```bash
kubectl apply -f kubernetes/canary/canary-deployment.yaml
```

### Step 3: Create the shared Service

```bash
kubectl apply -f kubernetes/canary/service.yaml
```

Verify resources:

```bash
kubectl get deployments
kubectl get pods --show-labels
kubectl get services
```

The Service selects both application versions using their shared application label:

```yaml
selector:
  app: canary-demo
```

### Step 4: Configure traffic distribution

Scale the Stable and Canary Deployments to control their relative Pod counts.

**70% Stable / 30% Canary**

```bash
kubectl scale deployment canary-stable --replicas=7
kubectl scale deployment canary-release --replicas=3
```

**20% Stable / 80% Canary**

```bash
kubectl scale deployment canary-stable --replicas=2
kubectl scale deployment canary-release --replicas=8
```

**50% Stable / 50% Canary**

```bash
kubectl scale deployment canary-stable --replicas=5
kubectl scale deployment canary-release --replicas=5
```

**100% Canary**

```bash
kubectl scale deployment canary-stable --replicas=0
kubectl scale deployment canary-release --replicas=10
```

These ratios represent the intended relative Pod distribution. Kubernetes Service routing does not guarantee an exact percentage of requests.

### Step 5: Verify traffic distribution

Check the running Deployments and Pods:

```bash
kubectl get deployments
kubectl get pods --show-labels
kubectl get endpoints canary-service
```

For an in-cluster request test, create a temporary test Pod:

```bash
kubectl run canary-traffic-test \
  --image=curlimages/curl:latest \
  --restart=Never \
  --command -- sleep 3600
```

Send requests to the application:

```bash
kubectl exec canary-traffic-test -- \
  sh -c 'for i in $(seq 1 20); do curl -s http://canary-service/version; echo; done'
```

### Step 6: Rollback to Stable V1

Restore all traffic to the Stable Deployment:

```bash
kubectl scale deployment canary-stable --replicas=10
kubectl scale deployment canary-release --replicas=0
```

Verify rollback:

```bash
kubectl get deployments
kubectl get pods --show-labels
kubectl get endpoints canary-service
```

Remove the temporary test Pod:

```bash
kubectl delete pod canary-traffic-test
```

---

# 8. Application Access and Verification

The application Services are configured as ClusterIP Services.

Use port-forwarding to access an application from your administration machine.

For Rolling Update:

```bash
kubectl port-forward service/rolling-update-service 8080:80
```

For Blue-Green:

```bash
kubectl port-forward service/blue-green-service 8080:80
```

For Canary:

```bash
kubectl port-forward service/canary-service 8080:80
```

Keep the port-forward command running and access:

```text
http://localhost:8080
```

Check the application health endpoint:

```bash
curl http://localhost:8080/health
```

Stop port-forwarding with `Ctrl+C` when finished.

---

# 9. General Kubernetes Verification Commands

Use these commands to inspect the deployed resources:

```bash
kubectl get deployments
kubectl get pods -o wide
kubectl get services
kubectl get endpoints
kubectl get replicasets
kubectl get events --sort-by=.metadata.creationTimestamp
```

Inspect an individual Deployment:

```bash
kubectl describe deployment <deployment-name>
```

Inspect application logs:

```bash
kubectl logs deployment/<deployment-name>
```

---

# 10. Cleanup

**Warning:** The following commands delete the application resources for the respective strategy. Run them only when you no longer need those deployments.

### Remove Rolling Update resources

```bash
kubectl delete -f kubernetes/rolling-update/
```

### Remove Blue-Green resources

```bash
kubectl delete -f kubernetes/blue-green/
```

### Remove Canary resources

```bash
kubectl delete -f kubernetes/canary/
```

Verify cleanup:

```bash
kubectl get deployments
kubectl get pods
kubectl get services
```

The EKS cluster and worker nodes are not deleted by these commands.

---

## 11. Troubleshooting

| Problem | Verification / Action |
|---|---|
| EKS connection failure | Check AWS credentials, IAM permissions and kubeconfig. |
| Pods stuck in ImagePullBackOff | Verify Docker Hub image names, tags and image availability. |
| Pods not Ready | Inspect Pod events, application logs and health probes. |
| Service has no endpoints | Check Service selectors against Pod labels. |
| Rollout is not completing | Inspect Deployment status and Pod events. |
| Application is inaccessible | Verify Service configuration and port-forwarding. |

Useful diagnostic commands:

```bash
kubectl describe pod <pod-name>
kubectl describe service <service-name>
kubectl logs <pod-name>
kubectl get events --sort-by=.metadata.creationTimestamp
```

---

## 12. Project Repository

**GitHub:**  
https://github.com/Irfan-devops1/Advanced-Kubernetes-Deployment-Strategies

**Author:** Irfan Ahmad  
**Professional Role:** DevOps Engineer

**Implemented Strategies:** Rolling Update | Blue-Green | Canary

**Cloud Platform:** AWS  
**Kubernetes Platform:** Amazon EKS
