# Kubernetes Canary Deployment Strategy on Amazon EKS

**Project:** Advanced Kubernetes Deployment Strategies
**Author:** Irfan Ahmad
**Role:** DevOps Engineer
**Cloud Platform:** Amazon Web Services (AWS)
**Kubernetes Platform:** Amazon EKS
**Region:** `ap-south-1`
**GitHub:** [Irfan-devops1](https://github.com/Irfan-devops1)

---

## 1. Project Overview

This project demonstrates the implementation of a **Canary Deployment Strategy** using Kubernetes on Amazon Elastic Kubernetes Service (Amazon EKS).

Canary deployment is a progressive release strategy in which a new application version is introduced alongside the existing stable version. Traffic is gradually distributed between both versions while the new release is validated.

In this implementation, Kubernetes replica counts are used to influence the approximate distribution of requests between Stable and Canary application Pods through a shared Kubernetes Service.

The project demonstrates:

- Deployment of the Stable application (V1).
- Deployment of the Canary application (V2).
- Running both versions simultaneously on Amazon EKS.
- Replica-based traffic distribution.
- 70:30 Stable-to-Canary configuration.
- 50:50 Stable-to-Canary configuration.
- 20:80 Stable-to-Canary configuration.
- Routing 100% of available traffic to Canary.
- Rollback to the original Stable version.
- Verification of application versions and Kubernetes resources.

### Important Technical Note

This project uses replica-based traffic distribution through a shared Kubernetes Service. It does not implement exact percentage-based traffic routing.

The relative number of Ready Pods influences endpoint selection, but actual request distribution may vary due to connection handling, endpoint selection, and networking behavior.

## 2. Architecture Diagram

The following architecture represents the Canary deployment implemented in this project.

![Canary Deployment Architecture - Irfan Ahmad](../../screenshots/canary/canary-architecture-irfan-ahmad.png)

### Architecture Components

| Component | Purpose |
|---|---|
| Amazon EKS | Managed Kubernetes control plane |
| EKS Worker Nodes | Run application containers |
| Stable Deployment | Runs application version V1 |
| Canary Deployment | Runs application version V2 |
| Stable Pods | Serve the existing production version |
| Canary Pods | Serve the new application release |
| Kubernetes Service | Distributes requests across selected Ready Pods |
| Docker Hub | Stores application container images |

### Traffic Flow

1. End users send requests to the Kubernetes Service.
2. The Service selects Pods matching the common application label.
3. Stable and Canary Pods receive requests through the shared Service.
4. Replica counts are adjusted to influence the approximate distribution.
5. After validation, traffic can be directed entirely to Canary by scaling Stable to zero.
6. If rollback is required, Stable is restored and Canary is scaled down.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Cloud Provider | AWS |
| Managed Kubernetes | Amazon EKS |
| Containerization | Docker |
| Container Registry | Docker Hub |
| Orchestration | Kubernetes |
| Command-Line Tool | kubectl |
| Operating System | Ubuntu |
| Application | Node.js-based demo application |
| Deployment Strategy | Canary Deployment |

## 4. Application Details

Both application versions use the same Docker Hub repository with different image tags.

| Configuration | Stable | Canary |
|---|---|---|
| Deployment | `canary-stable` | `canary-release` |
| Docker Image | `v1-canary` | `v2-canary` |
| Application Version | 1.0.0 | 2.0.0 |
| Environment | STABLE | CANARY |
| Pod Label | `track=stable` | `track=canary` |

**Docker Hub Repository:**

`irfanahmadbhat/k8s-deployment-demo`

**Kubernetes Service:** `canary-service`

**Container Port:** `3000`

**Service Type:** `ClusterIP`

## 5. Prerequisites

Ensure the following tools and resources are available:

- AWS account with appropriate permissions.
- Running Amazon EKS cluster.
- EC2 administration server.
- AWS CLI.
- kubectl.
- Docker.
- Docker Hub account.
- Stable and Canary images pushed to Docker Hub.

### 5.1 Verify AWS CLI

```bash
aws --version
```

### 5.2 Configure EKS Access

```bash
aws eks update-kubeconfig \
  --region ap-south-1 \
  --name advanced-k8s-cluster
```

### 5.3 Verify Kubernetes Connectivity

```bash
kubectl get nodes -o wide
```

Ensure that the worker nodes are in the `Ready` state.

### 5.4 Pull Application Images

```bash
docker pull irfanahmadbhat/k8s-deployment-demo:v1-canary

docker pull irfanahmadbhat/k8s-deployment-demo:v2-canary
```

### Screenshots

![EKS Cluster Overview](../../screenshots/canary/01-deploy-stable-v1.png)

## 6. Deploy the Stable Application – V1

The Stable Deployment represents the existing production application.

**Configuration:**

- Deployment: `canary-stable`
- Image: `irfanahmadbhat/k8s-deployment-demo:v1-canary`
- Application version: `1.0.0`
- Environment: `STABLE`
- Initial replicas: 10

Apply the Stable Deployment:

```bash
kubectl apply -f stable-deployment.yaml
```

Check Deployment status:

```bash
kubectl get deployment canary-stable
```

Check Stable Pods:

```bash
kubectl get pods -l app=canary-demo,track=stable -o wide
```

Verify rollout completion:

```bash
kubectl rollout status deployment/canary-stable
```

Verify the container image:

```bash
kubectl get deployment canary-stable \
  -o jsonpath='{.spec.template.spec.containers[0].image}{"\n"}'
```

### Screenshots

![Stable V1 Deployment](../../screenshots/canary/02-stable-pods.png)

![Stable Application Browser Verification](../../screenshots/canary/03-stable-v1-browser.png)

## 7. Deploy the Canary Application – V2

The Canary Deployment introduces the new application release alongside the existing Stable version.

**Configuration:**

- Deployment: `canary-release`
- Image: `irfanahmadbhat/k8s-deployment-demo:v2-canary`
- Application version: `2.0.0`
- Environment: `CANARY`
- Initial replicas: 10

Apply the Canary Deployment:

```bash
kubectl apply -f canary-deployment.yaml
```

Check Deployment status:

```bash
kubectl get deployment canary-release
```

Check Canary Pods:

```bash
kubectl get pods -l app=canary-demo,track=canary -o wide
```

Verify rollout completion:

```bash
kubectl rollout status deployment/canary-release
```

Verify both Deployments:

```bash
kubectl get deployments
```

At this stage, both application versions are available in the EKS cluster.

### Screenshots

![Canary V2 Deployment](../../screenshots/canary/04-deploy-canary-v2.png)

![Stable and Canary Deployments](../../screenshots/canary/05-canary-release-v2-deployment-and-service.png)

![Canary Application Browser Verification](../../screenshots/canary/06-canary-release-v2-browser.png)

![Stable and Canary EKS Resources](../../screenshots/canary/07-eks-resources-stable-v1-and-canary-v2.png)

## 8. Create the Shared Kubernetes Service

A shared Kubernetes Service distributes requests across the Stable and Canary application Pods.

Both Deployments use the common application label:

```yaml
app: canary-demo
```

Their individual `track` labels distinguish the versions:

```yaml
track: stable
```

```yaml
track: canary
```

The Service selects the common application label, allowing both versions to become Service endpoints.

**Service configuration:**

- Name: `canary-service`
- Type: `ClusterIP`
- Port: `80`
- Target Port: `3000`
- Selector: `app=canary-demo`

Apply the Service:

```bash
kubectl apply -f service.yaml
```

Verify the Service:

```bash
kubectl get service canary-service
```

Inspect endpoints:

```bash
kubectl get endpoints canary-service -o wide
```

Inspect EndpointSlices:

```bash
kubectl get endpointslice \
  -l kubernetes.io/service-name=canary-service -o wide
```

### Screenshots

![Canary Service Configuration](../../screenshots/canary/08-traffic-split-stable-70-canary-30.png)

![Shared Service Endpoints](../../screenshots/canary/09-traffic-split-stable-20-canary-80.png)

## 9. Configure Progressive Traffic Distribution

The traffic experiments were performed by changing the number of replicas in both Deployments.

The shared Service continues selecting both Stable and Canary Pods.

### 9.1 Initial Distribution – 70:30

Configure seven Stable replicas and three Canary replicas:

```bash
kubectl scale deployment canary-stable --replicas=7

kubectl scale deployment canary-release --replicas=3
```

Verify:

```bash
kubectl get deployments

kubectl get pods -l app=canary-demo -o wide

kubectl get endpoints canary-service -o wide
```

### 9.2 Increase Canary Distribution – 20:80

Configure two Stable replicas and eight Canary replicas:

```bash
kubectl scale deployment canary-stable --replicas=2

kubectl scale deployment canary-release --replicas=8
```

Verify:

```bash
kubectl get deployments

kubectl get pods -l app=canary-demo -o wide
```

### 9.3 Balanced Distribution – 50:50

Configure five Stable replicas and five Canary replicas:

```bash
kubectl scale deployment canary-stable --replicas=5

kubectl scale deployment canary-release --replicas=5
```

Verify:

```bash
kubectl get deployments

kubectl get pods -l app=canary-demo -o wide

kubectl get endpoints canary-service -o wide
```

### Traffic Configuration Summary

| Stage | Stable Replicas | Canary Replicas | Intended Distribution |
|---|---:|---:|---|
| Initial | 7 | 3 | 70:30 |
| Increased Canary | 2 | 8 | 20:80 |
| Balanced | 5 | 5 | 50:50 |

### Screenshots

![70:30 Traffic Configuration](../../screenshots/canary/08-traffic-split-stable-70-canary-30.png)

![20:80 Traffic Configuration](../../screenshots/canary/09-traffic-split-stable-20-canary-80.png)

![50:50 Traffic Configuration](../../screenshots/canary/10-traffic-split-stable-50-canary-50.png)

## 10. Verify Application Traffic Distribution

To validate the traffic distribution, a temporary testing Pod was created inside the Kubernetes cluster.

Create the test Pod:

```bash
kubectl run canary-traffic-test \
  --image=curlimages/curl:latest \
  --restart=Never \
  --command -- sleep 3600
```

Verify:

```bash
kubectl get pod canary-traffic-test
```

Generate 50 requests through the shared Service:

```bash
for i in $(seq 1 50); do
  kubectl exec canary-traffic-test -- \
    curl -s --max-time 5 -H "Connection: close" \
    http://canary-service/version
done | tee /tmp/canary-50-results.txt
```

Count Stable responses:

```bash
grep -o '"environment":"STABLE"' \
  /tmp/canary-50-results.txt | wc -l
```

Count Canary responses:

```bash
grep -o '"environment":"CANARY"' \
  /tmp/canary-50-results.txt | wc -l
```

### Actual 50-Request Test Result

The observed results during the 50-request experiment were:

| Environment | Requests |
|---|---:|
| Stable | 28 |
| Canary | 22 |
| Total | 50 |

This confirms that requests reached both application versions during the experiment.

The observed results are not a guarantee of an exact 50:50 traffic split.

### Screenshots

![50:50 Pod Distribution Verification](../../screenshots/canary/11-verify-50-50-pod-distribution.png)

![Canary Traffic Distribution Verification](../../screenshots/canary/12-verify-canary-traffic-distribution.png)

## 11. Promote Canary – Route 100% of Available Traffic to V2

After validating the Canary application, the deployment was promoted by scaling Stable to zero replicas and maintaining ten Canary replicas.

Scale down Stable:

```bash
kubectl scale deployment canary-stable --replicas=0
```

Scale Canary to ten replicas:

```bash
kubectl scale deployment canary-release --replicas=10
```

Verify:

```bash
kubectl get deployments

kubectl get pods -l app=canary-demo -o wide

kubectl get endpoints canary-service -o wide
```

Test the application:

```bash
kubectl exec canary-traffic-test -- \
  curl -s http://canary-service/version
```

Expected application identity:

```json
{
  "application": "Kubernetes Deployment Strategies",
  "environment": "CANARY",
  "version": "2.0.0"
}
```

At this stage, the available Service endpoints belong to the Canary version.

### Screenshots

![Switch to 100 Percent Canary](../../screenshots/canary/13-switch-100-percent-traffic-to-canary.png)

![Canary Routing Verification on EKS](../../screenshots/canary/14-verify-100-percent-canary-routing-on-eks.png)

![Canary 10 Stable 0 Pods](../../screenshots/canary/15-canary-10-stable-0-pods.png)

![Canary V2 Browser Verification](../../screenshots/canary/16-canary-v2-100-percent-browser-verification.png)

## 12. Rollback – Restore Stable V1

Rollback is an essential part of a safe deployment strategy.

If the new release needs to be withdrawn, the original Stable version can be restored by adjusting the replica counts.

In this implementation, rollback was successfully demonstrated by restoring ten Stable replicas and scaling Canary to zero.

### Step 1: Restore Stable Deployment

```bash
kubectl scale deployment canary-stable --replicas=10
```

### Step 2: Scale Down Canary Deployment

```bash
kubectl scale deployment canary-release --replicas=0
```

### Step 3: Verify Deployment Status

```bash
kubectl get deployments
```

### Step 4: Verify Application Pods

```bash
kubectl get pods -l app=canary-demo -o wide
```

### Step 5: Verify Service Endpoints

```bash
kubectl get endpoints canary-service -o wide
```

The Service should now have only Stable application endpoints.

### Step 6: Verify Restored Application

```bash
kubectl exec canary-traffic-test -- \
  curl -s http://canary-service/version
```

Expected application identity:

```json
{
  "application": "Kubernetes Deployment Strategies",
  "environment": "STABLE",
  "version": "1.0.0"
}
```

### Step 7: Verify with Multiple Requests

```bash
for i in $(seq 1 20); do
  kubectl exec canary-traffic-test -- \
    curl -s --max-time 5 -H "Connection: close" \
    http://canary-service/version
done
```

The rollback verification returned:

| Environment | Responses |
|---|---:|
| Stable | 20 |
| Canary | 0 |

This confirmed that the Stable application was restored successfully.

### Screenshots

![Restore Stable V1 Replicas](../../screenshots/canary/17-restore-stable-v1-to-10-replicas.png)

![Pods After Rollback](../../screenshots/canary/18-verify-pods-after-rollback.png)

![Stable V1 Restored in Browser](../../screenshots/canary/19-stable-v1-restored-browser-verification.png)

![Final Stable and Canary Pod Verification](../../screenshots/canary/20-final-stable-and-canary-pod-verification.png)

## 13. Final Kubernetes Deployment State

After completing the Canary promotion and rollback demonstration, the final cluster state was restored to the original Stable version.

| Resource | Final Configuration |
|---|---|
| Stable Deployment | `canary-stable` |
| Stable Replicas | 10 |
| Stable Version | 1.0.0 |
| Canary Deployment | `canary-release` |
| Canary Replicas | 0 |
| Canary Version | 2.0.0 |
| Shared Service | `canary-service` |
| Service Type | ClusterIP |
| Active Application | Stable V1 |
| Rollback Status | Successful |

Final verification commands:

```bash
kubectl get deployments

kubectl get pods -o wide

kubectl get svc

kubectl get endpoints canary-service
```

## 14. Cleanup

The temporary traffic-testing Pod can be removed after verification:

```bash
kubectl delete pod canary-traffic-test
```

To remove the Canary application resources when the project is no longer required:

```bash
kubectl delete -f stable-deployment.yaml

kubectl delete -f canary-deployment.yaml

kubectl delete -f service.yaml
```

**Note:** Run cleanup only when you no longer need the deployment or its screenshots.

## 15. Key Learnings

This implementation provided practical experience with:

- Canary deployment strategy on Amazon EKS.
- Deploying multiple application versions simultaneously.
- Managing Kubernetes Deployments and replica counts.
- Configuring a shared Kubernetes Service.
- Understanding Service endpoint selection.
- Performing progressive application releases.
- Testing application responses through Kubernetes networking.
- Observing real traffic distribution.
- Promoting a new application version.
- Performing rollback to a previously stable version.
- Verifying application availability after rollback.

## 16. Project Repository

**GitHub Repository:**

[Advanced Kubernetes Deployment Strategies](https://github.com/Irfan-devops1/Advanced-Kubernetes-Deployment-Strategies)

**Author:** Irfan Ahmad
**Professional Title:** DevOps Engineer
**GitHub Profile:** [Irfan-devops1](https://github.com/Irfan-devops1)

---

*This project is part of the Advanced Kubernetes Deployment Strategies portfolio, demonstrating Rolling Update, Blue-Green Deployment, and Canary Deployment using Amazon EKS.*
