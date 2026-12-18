# Kubernetes Rolling Update Deployment Strategy on Amazon EKS

![Rolling Update Architecture - Irfan Ahmad DevOps Engineer](../../screenshots/rolling-update/rolling-update-architecture-irfan-ahmad.png)

## Project Overview

This project demonstrates the **Kubernetes Rolling Update deployment strategy** using Amazon Elastic Kubernetes Service (Amazon EKS).

The objective is to upgrade an application from Version 1 (V1) to Version 2 (V2) without taking the application completely offline.

Kubernetes Rolling Updates gradually replace old application Pods with new Pods while maintaining application availability. The project also demonstrates how to inspect deployment revisions and roll back to a previous stable version.

### Architecture Explanation

The architecture illustrates the interaction between users, Kubernetes Services, Deployments, ReplicaSets, application Pods, health probes, and EKS worker nodes.

1. Users access the application through a Kubernetes Service.
2. The Service routes requests to eligible application Pods.
3. A Kubernetes Deployment manages the desired number of replicas.
4. ReplicaSets maintain the Pods belonging to different application versions.
5. During an upgrade, Kubernetes gradually replaces V1 Pods with V2 Pods.
6. Readiness and liveness probes help monitor application health.
7. If an upgrade needs to be reversed, Kubernetes can roll back to a previous Deployment revision.

The architecture image is a conceptual representation of the deployment process.

---

## 1. Project Objectives

- Deploy an application on Amazon EKS.
- Configure a Kubernetes Deployment with three replicas.
- Expose the application using a Kubernetes Service.
- Implement the Rolling Update deployment strategy.
- Upgrade the application from V1 to V2.
- Monitor Pod replacement during the rollout.
- Verify the updated application.
- Perform a rollback from V2 to V1.
- Verify that the previous stable version is restored.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| AWS | Cloud infrastructure |
| Amazon EKS | Managed Kubernetes service |
| Kubernetes | Container orchestration |
| Docker | Containerization |
| Docker Hub | Container image registry |
| kubectl | Kubernetes cluster management |
| Linux / Ubuntu | EC2 administration |
| YAML | Kubernetes resource configuration |

## 3. Prerequisites

Before starting, make sure you have:

- An AWS account.
- An Amazon EKS cluster.
- At least two Ready worker nodes.
- An Ubuntu EC2 instance or another administration machine.
- AWS CLI installed and configured.
- kubectl installed.
- Docker installed.
- Docker Hub account.
- Application V1 and V2 container images available in Docker Hub.

### Verify AWS CLI

```bash
aws --version
```

### Verify kubectl

```bash
kubectl version --client
```

### Configure EKS Access

Update the kubeconfig:

```bash
aws eks update-kubeconfig \
  --region ap-south-1 \
  --name advanced-k8s-cluster
```

### Verify Cluster Connectivity

```bash
kubectl get nodes
```

**Screenshot 01 – EKS Cluster Overview**

![EKS Cluster Overview](../../screenshots/rolling-update/01-eks-cluster-overview.png)

**Screenshot 02 – EKS Worker Nodes**

![EKS Worker Nodes](../../screenshots/rolling-update/02-eks-worker-nodes.png)

---

## 4. Application Deployment – Version 1

The initial deployment uses application version V1.

The Deployment maintains three application replicas.

### Apply the Kubernetes Manifests

From the project root:

```bash
kubectl apply -f kubernetes/rolling-update/
```

### Verify Deployment

```bash
kubectl get deployments
```

### Verify Running Pods

```bash
kubectl get pods -o wide
```

### Verify Services

```bash
kubectl get services
```

**Screenshot 03 – Initial V1 Deployment**

![Initial V1 Deployment](../../screenshots/rolling-update/03-initial-v1-deployment.png)

**Screenshot 04 – V1 Pods and Services**

![V1 Pods and Services](../../screenshots/rolling-update/04-v1-pods-and-services.png)

**Screenshot 05 – V1 Kubernetes Resources**

![V1 Kubernetes Resources](../../screenshots/rolling-update/05-v1-kubernetes-resources.png)

### Verify Deployment Rollout History

```bash
kubectl rollout history deployment/rolling-update-demo
```

This command displays the available Deployment revisions.

**Screenshot 06 – Initial Rollout History**

![Initial Rollout History](../../screenshots/rolling-update/06-initial-rollout-history.png)

### Access the Application

Open the application using the configured access method.

Verify that the application displays:

- Application: Kubernetes Deployment Strategies
- Version: 1.0.0

**Screenshot 07 – V1 Application in Browser**

![V1 Application Browser](../../screenshots/rolling-update/07-v1-application-browser.png)

---

## 5. Rolling Update Strategy Configuration

Kubernetes supports rolling updates through the Deployment strategy configuration.

The following settings control how Pods are replaced during an update:

```yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxSurge: 1
    maxUnavailable: 0
```

### Configuration Explanation

| Parameter | Value | Description |
|---|---:|---|
| Strategy | RollingUpdate | Replaces Pods gradually |
| Replicas | 3 | Desired application replicas |
| maxSurge | 1 | Allows one additional Pod during the update |
| maxUnavailable | 0 | Prevents reducing the available replica count during the rollout |

The `maxSurge` and `maxUnavailable` settings help control application availability while Kubernetes replaces old Pods.

### Health Checks

Readiness and liveness probes are configured to monitor application health.

- **Readiness Probe:** Determines whether a Pod is ready to receive traffic.
- **Liveness Probe:** Helps Kubernetes detect and restart unhealthy containers.

---

## 6. Upgrade Application from V1 to V2

The next step is to upgrade the application image from V1 to V2.

During the update, Kubernetes creates new Pods and gradually terminates the old Pods according to the configured Rolling Update strategy.

### Update the Container Image

```bash
kubectl set image deployment/rolling-update-demo \
  <container-name>=irfanahmadbhat/k8s-deployment-demo:v2
```

Replace `<container-name>` with the actual container name defined in the Deployment.

### Monitor the Rolling Update

```bash
kubectl rollout status deployment/rolling-update-demo
```

### Watch Pod Replacement

```bash
kubectl get pods -w
```

Observe how Kubernetes creates the new V2 Pods and replaces the old V1 Pods.

**Screenshot 08 – Rolling Update in Progress**

![Rolling Update in Progress](../../screenshots/rolling-update/08-rolling-update-in-progress.png)

**Screenshot 09 – V1 to V2 Pod Replacement**

![V1 to V2 Pod Replacement](../../screenshots/rolling-update/09-v1-to-v2-pod-replacement.png)

---

## 7. Verify Version 2 Deployment

After the rollout completes, verify that the Deployment is running the updated image.

### Verify Deployment

```bash
kubectl get deployment rolling-update-demo
```

### Verify Pods

```bash
kubectl get pods -o wide
```

### Verify Container Image

```bash
kubectl describe deployment rolling-update-demo
```

### Verify Rollout Status

```bash
kubectl rollout status deployment/rolling-update-demo
```

**Screenshot 10 – V2 Pods Running on EKS**

![V2 Pods on EKS](../../screenshots/rolling-update/10-v2-pods-on-eks.png)

**Screenshot 11 – V2 Rollout Verification**

![V2 Rollout Verification](../../screenshots/rolling-update/11-v2-rollout-verification.png)

### Verify Application in Browser

Access the same application endpoint and verify that it now displays:

- Application: Kubernetes Deployment Strategies
- Version: 2.0.0

**Screenshot 12 – V2 Application in Browser**

![V2 Application Browser](../../screenshots/rolling-update/12-v2-application-browser.png)

### Verify Kubernetes Resources and ReplicaSets

```bash
kubectl get all
```

```bash
kubectl get replicasets
```

ReplicaSets allow you to inspect the different application revisions involved in the rollout.

**Screenshot 13 – V2 Resources and API Verification**

![V2 Resources and API Verification](../../screenshots/rolling-update/13-v2-resources-and-api-verification.png)

**Screenshot 14 – Rolling Update Rollout and ReplicaSets**

![Rolling Update Rollout and ReplicaSets](../../screenshots/rolling-update/14-rolling-update-rollout-and-replicasets.png)

---

## 8. Rollback from V2 to V1

Kubernetes maintains Deployment revision history, allowing an application to be restored to a previous revision.

In this project, the application is rolled back from V2 to V1.

### Check Deployment History

```bash
kubectl rollout history deployment/rolling-update-demo
```

### Inspect a Previous Revision

```bash
kubectl rollout history deployment/rolling-update-demo --revision=1
```

Use the revision number corresponding to the original V1 deployment.

**Screenshot 15 – Application Before Rollback**

![Before Rollback](../../screenshots/rolling-update/15-before-rollback.png)

### Execute Rollback

```bash
kubectl rollout undo deployment/rolling-update-demo
```

### Monitor Rollback

```bash
kubectl rollout status deployment/rolling-update-demo
```

**Screenshot 16 – Rollback Execution**

![Rollback Execution](../../screenshots/rolling-update/16-rollback-execution.png)

### Verify Rollback Completion

```bash
kubectl rollout history deployment/rolling-update-demo
```

```bash
kubectl get deployment rolling-update-demo
```

**Screenshot 17 – Rollback Completion Verification**

![Rollback Completion](../../screenshots/rolling-update/17-rollback-completion-verification.png)

### Verify Pods After Rollback

```bash
kubectl get pods -o wide
```

Confirm that the application is running the restored V1 image.

**Screenshot 18 – Pods After Rollback**

![Pods After Rollback](../../screenshots/rolling-update/18-pods-after-rollback.png)

### Verify Restored Application

Access the application again and verify that it displays Version 1.0.0.

**Screenshot 19 – V1 Application Restored**

![V1 Application Restored](../../screenshots/rolling-update/19-v1-application-restored.png)

---

## 9. Final Verification

Run the following commands to verify the final deployment state.

### Deployment

```bash
kubectl get deployment rolling-update-demo
```

### Pods

```bash
kubectl get pods -o wide
```

### Services

```bash
kubectl get services
```

### ReplicaSets

```bash
kubectl get replicasets
```

### Rollout History

```bash
kubectl rollout history deployment/rolling-update-demo
```

### Application Verification

Confirm that the application is accessible and displays the restored V1 version.

---

## 10. Cleanup

After completing the demonstration, remove the Kubernetes resources created for this strategy.

```bash
kubectl delete -f kubernetes/rolling-update/
```

Verify that the resources have been removed:

```bash
kubectl get deployments
kubectl get pods
kubectl get services
```

Only remove resources belonging to this demonstration. Do not delete shared EKS infrastructure or resources used by other applications.

---

## 11. Key Learnings

Through this implementation, I gained practical experience with:

- Deploying applications on Amazon EKS.
- Managing Kubernetes Deployments and ReplicaSets.
- Configuring Rolling Update deployment strategies.
- Understanding `maxSurge` and `maxUnavailable`.
- Monitoring Pod creation and termination.
- Updating container images without replacing the entire application at once.
- Verifying application versions after deployment.
- Inspecting Kubernetes rollout history.
- Performing application rollbacks using `kubectl rollout undo`.
- Restoring a previous stable application version.

## 12. Project Outcome

Successfully implemented and tested the Kubernetes Rolling Update deployment strategy on Amazon EKS.

The project demonstrated:

1. Initial deployment of application V1.
2. Rolling upgrade from V1 to V2.
3. Verification of updated Pods and application version.
4. Inspection of Deployment revisions and ReplicaSets.
5. Rollback from V2 to V1.
6. Verification that the original stable version was restored.

---

## Author

**Irfan Ahmad**
DevOps Engineer

**GitHub:** [github.com/Irfan-devops1](https://github.com/Irfan-devops1)

**Project Repository:** [Advanced Kubernetes Deployment Strategies](https://github.com/Irfan-devops1/Advanced-Kubernetes-Deployment-Strategies)

*Building, deploying, monitoring, and managing reliable cloud-native applications.*
