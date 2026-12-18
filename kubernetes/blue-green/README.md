# Kubernetes Blue-Green Deployment Strategy on Amazon EKS

![Blue-Green Deployment Architecture - Irfan Ahmad DevOps Engineer](../../screenshots/blue-green/blue-green-architecture-irfan-ahmad.png)

## 1. Project Overview

This project demonstrates the **Kubernetes Blue-Green Deployment Strategy** using Amazon Elastic Kubernetes Service (Amazon EKS).

Blue-Green deployment is a release strategy in which two separate application environments are maintained:

- **Blue Environment:** The currently active, stable application version.
- **Green Environment:** The new application version prepared for release.

Both environments can run simultaneously. A Kubernetes Service controls which environment receives production traffic.

Once the Green environment is deployed and verified, production traffic is switched from Blue to Green. If an issue occurs, traffic can be switched back to Blue.

This project demonstrates deployment, traffic switching, verification, and rollback using Kubernetes resources on Amazon EKS.

### Architecture Explanation

1. Users access the application through the production endpoint.
2. The Kubernetes Service routes traffic to the selected environment.
3. The Blue Deployment runs the stable application version.
4. The Green Deployment runs the new application version.
5. Both environments operate independently.
6. The Service selector is updated to route traffic to Green after validation.
7. If required, the Service selector is changed back to Blue to restore the previous version.

The architecture image is a conceptual representation of the Blue-Green deployment workflow.

## 2. Project Objectives

- Deploy an application on Amazon EKS.
- Create separate Blue and Green Kubernetes Deployments.
- Run different application versions simultaneously.
- Configure a Kubernetes Service to manage production traffic.
- Switch traffic from Blue to Green.
- Verify the new application version through the same production endpoint.
- Perform rollback from Green to Blue.
- Verify restoration of the stable application version.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| AWS | Cloud infrastructure |
| Amazon EKS | Managed Kubernetes service |
| Kubernetes | Container orchestration |
| Docker | Containerization |
| Docker Hub | Container image registry |
| kubectl | Kubernetes cluster management |
| Ubuntu | Administration environment |
| YAML | Kubernetes resource configuration |

## 4. Prerequisites

Before starting, ensure that you have:

- An AWS account.
- An Amazon EKS cluster.
- Ready EKS worker nodes.
- AWS CLI installed.
- kubectl installed.
- Docker installed.
- Docker Hub account.
- V1 and V2 application images available in Docker Hub.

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

**Screenshot 01 – Blue Deployment**

![Blue Deployment](../../screenshots/blue-green/01-blue-deployment.png)

**Screenshot 02 – Blue Deployment Details**

![Blue Deployment Details](../../screenshots/blue-green/02-blue-deployment-details.png)

## 5. Deploy Blue Environment – Version 1

The Blue environment represents the currently active application.

The Blue Deployment runs three replicas using application version 1.0.0.

### Apply Kubernetes Manifests

From the project root:

```bash
kubectl apply -f kubernetes/blue-green/
```

### Verify Blue Deployment

```bash
kubectl get deployment blue-deployment
```

### Verify Blue Pods

```bash
kubectl get pods -l version=blue -o wide
```

### Verify All Deployments

```bash
kubectl get deployments
```

**Screenshot 03 – Blue Pods**

![Blue Pods](../../screenshots/blue-green/03-blue-pods.png)

## 6. Create Production Kubernetes Service

The Kubernetes Service acts as the production traffic entry point.

Initially, the Service selector points to the Blue environment:

```yaml
selector:
  app: blue-green-demo
  version: blue
```

### Verify Service

```bash
kubectl get services
```

### Inspect Service Configuration

```bash
kubectl describe service blue-green-service
```

### Verify Service Endpoints

```bash
kubectl get endpoints blue-green-service
```

**Screenshot 04 – Blue Service Created**

![Blue Service Created](../../screenshots/blue-green/04-blue-service-created.png)

### Verify Blue Application in Browser

Access the production application endpoint.

Confirm that the application displays:

- Environment: BLUE
- Version: 1.0.0

**Screenshot 05 – Blue Production Browser**

![Blue Production Browser](../../screenshots/blue-green/05-blue-production-browser.png)

### Verify Service Selector and API Response

```bash
kubectl get service blue-green-service \
  -o jsonpath='{.spec.selector}'
```

```bash
kubectl get endpoints blue-green-service
```

**Screenshot 06 – Blue Service Selector and API Response**

![Blue Service Selector API Response](../../screenshots/blue-green/06-blue-service-selector-api-response.png)

**Screenshot 07 – Blue and Green Pods on EKS**

![Blue and Green Pods on EKS](../../screenshots/blue-green/07-blue-green-pods-on-eks.png)

## 7. Deploy Green Environment – Version 2

The Green environment contains the new application release.

The Green Deployment runs application version 2.0.0 independently of the Blue Deployment.

### Apply Green Deployment

The Green Deployment manifest is included in the project Kubernetes configuration directory:

```bash
kubectl apply -f kubernetes/blue-green/
```

### Verify Green Deployment

```bash
kubectl get deployment green-deployment
```

### Verify Green Pods

```bash
kubectl get pods -l version=green -o wide
```

### Verify Both Environments

```bash
kubectl get deployments
kubectl get pods -o wide
```

Both Blue and Green environments should be running simultaneously.

**Screenshot 08 – Green Deployment**

![Green Deployment](../../screenshots/blue-green/08-green-deployment.png)

**Screenshot 09 – Latest Green Pods**

![Latest Green Pods](../../screenshots/blue-green/09-latest-green-pods.png)

**Screenshot 10 – Green Pods on EKS**

![Green Pods on EKS](../../screenshots/blue-green/10-green-pods-on-eks.png)

**Screenshot 11 – Green Deployment Details**

![Green Deployment Details](../../screenshots/blue-green/11-green-deployment-details.png)

## 8. Switch Production Traffic from Blue to Green

After deploying and verifying the Green environment, production traffic can be switched by changing the Kubernetes Service selector.

Initially, the Service selector is:

```yaml
version: blue
```

The selector is updated to:

```yaml
version: green
```

### Update the Service Selector

```bash
kubectl patch service blue-green-service \
  -p '{"spec":{"selector":{"app":"blue-green-demo","version":"green"}}}'
```

### Verify Service Selector

```bash
kubectl describe service blue-green-service
```

### Verify Green Endpoints

```bash
kubectl get endpoints blue-green-service
```

The Service should now select the Green Pods.

**Screenshot 12 – Pods After Green Switch**

![Pods After Green Switch](../../screenshots/blue-green/12-pods-after-green-switch.png)

### Verify Green Application Through the Same Production URL

Open the same production application endpoint used for the Blue environment.

Confirm that the application now displays:

- Environment: GREEN
- Version: 2.0.0

**Screenshot 13 – Green Production Through Same URL**

![Green Production Same URL](../../screenshots/blue-green/13-green-production-same-url.png)

**Screenshot 14 – Traffic Switched to Green**

![Traffic Switched to Green](../../screenshots/blue-green/14-traffic-switched-to-green.png)

**Screenshot 15 – Green Service Routing and API Response**

![Green Service Routing API Response](../../screenshots/blue-green/15-green-service-routing-api-response.png)

## 9. Verify Service Routing

Inspect the Service selector and endpoints to confirm which application environment receives production traffic.

### Inspect Service Selector

```bash
kubectl get service blue-green-service \
  -o jsonpath='{.spec.selector}'
```

### Inspect Service Endpoints

```bash
kubectl get endpoints blue-green-service
```

### Inspect All Application Pods

```bash
kubectl get pods -o wide
```

**Screenshot 16 – Blue Service Routing**

![Blue Service Routing](../../screenshots/blue-green/16-blue-service-routing.png)

## 10. Rollback from Green to Blue

If the Green release needs to be reversed, production traffic can be switched back to the previous stable Blue environment.

In this project, rollback was demonstrated by updating the Kubernetes Service selector.

### Switch Service Selector Back to Blue

```bash
kubectl patch service blue-green-service \
  -p '{"spec":{"selector":{"app":"blue-green-demo","version":"blue"}}}'
```

### Verify Service Selector

```bash
kubectl describe service blue-green-service
```

### Verify Blue Endpoints

```bash
kubectl get endpoints blue-green-service
```

The production Service should now route traffic to the Blue Pods.

**Screenshot 17 – Rollback from Green to Blue**

![Rollback Green to Blue](../../screenshots/blue-green/17-rollback-green-to-blue.png)

**Screenshot 18 – Final Pods After Rollback**

![Final Pods After Rollback](../../screenshots/blue-green/18-final-pods-after-rollback.png)

### Verify Restored Application

Open the same production application endpoint.

Confirm that the application displays:

- Environment: BLUE
- Version: 1.0.0

**Screenshot 19 – Rollback Green to Blue Verification**

![Rollback Green to Blue Verification](../../screenshots/blue-green/19-rollback-green-to-blue.png)

## 11. Final Verification

Run the following commands to verify the final deployment state.

### Deployments

```bash
kubectl get deployments
```

### Pods

```bash
kubectl get pods -o wide
```

### Services

```bash
kubectl get services
```

### Service Selector

```bash
kubectl get service blue-green-service \
  -o jsonpath='{.spec.selector}'
```

### Service Endpoints

```bash
kubectl get endpoints blue-green-service
```

### Final Demonstrated State

| Resource | Final state |
|---|---|
| Blue Deployment | 3 replicas |
| Green Deployment | 3 replicas |
| Production Service | Selects Blue |
| Application environment | BLUE |
| Application version | 1.0.0 |

Both environments were maintained during the demonstration, and the production Service was switched back to Blue during rollback.

## 12. Cleanup

After completing the demonstration, remove the Kubernetes resources created for this strategy.

```bash
kubectl delete -f kubernetes/blue-green/
```

Verify resource removal:

```bash
kubectl get deployments
kubectl get pods
kubectl get services
```

Only delete resources belonging to this demonstration. Do not delete shared EKS infrastructure or unrelated workloads.

## 13. Key Learnings

Through this implementation, I gained practical experience with:

- Deploying applications on Amazon EKS.
- Managing multiple Kubernetes Deployments.
- Maintaining independent Blue and Green environments.
- Configuring Kubernetes Service selectors.
- Switching production traffic between application versions.
- Verifying Kubernetes Service endpoints.
- Running and validating new application releases.
- Performing rollback by changing Service selectors.
- Restoring a previous stable application version.

## 14. Project Outcome

Successfully implemented and tested the Kubernetes Blue-Green Deployment Strategy on Amazon EKS.

The project demonstrated:

1. Initial deployment of the Blue application.
2. Deployment of a separate Green application.
3. Running both environments simultaneously.
4. Switching production traffic from Blue to Green.
5. Verifying the new application through the same production endpoint.
6. Rolling back from Green to Blue.
7. Verifying restoration of the original stable application.

---

## Author

**Irfan Ahmad**
DevOps Engineer

**GitHub:** [github.com/Irfan-devops1](https://github.com/Irfan-devops1)

**Project Repository:** [Advanced Kubernetes Deployment Strategies](https://github.com/Irfan-devops1/Advanced-Kubernetes-Deployment-Strategies)

*Building, deploying, and managing reliable cloud-native applications.*
