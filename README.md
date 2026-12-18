# Advanced Kubernetes Deployment Strategies on AWS EKS

![Overall Project Architecture](screenshots/advanced-kubernetes-deployment-strategies-architecture-irfan-ahmad.png)


**A Hands-On Kubernetes Project by Irfan Ahmad | DevOps Engineer**

A practical implementation of three production-oriented Kubernetes deployment strategies on **Amazon Elastic Kubernetes Service (Amazon EKS)**: Rolling Update, Blue-Green Deployment, and Canary Deployment.

This project demonstrates application releases, version upgrades, traffic management, deployment verification, and rollback using Kubernetes Deployments and Services.

---

## Project Architecture

The following diagram provides an overview of the three deployment strategies implemented in this project.

```mermaid
flowchart TB
    USER(["End Users"])

    subgraph AWS["AWS Cloud - ap-south-1"]
        subgraph EKS["Amazon EKS Cluster"]
            subgraph ROLLING["1. Rolling Update"]
                R1["Application V1"]
                R2["Application V2"]
                R1 -->|"Gradual Pod Replacement"| R2
            end

            subgraph BG["2. Blue-Green Deployment"]
                BLUE["Blue Environment<br/>V1"]
                GREEN["Green Environment<br/>V2"]
                BGSVC["Production Service<br/>Selector Switch"]
                BLUE --> BGSVC
                GREEN --> BGSVC
            end

            subgraph CANARY["3. Canary Deployment"]
                STABLE["Stable Deployment<br/>V1"]
                CAN["Canary Deployment<br/>V2"]
                CSVC["Shared Kubernetes Service"]
                STABLE --> CSVC
                CAN --> CSVC
            end
        end

        NODES["EKS Worker Nodes"]
        ADMIN["EC2 Administration Server<br/>kubectl"]
        REGISTRY["Docker Hub<br/>Container Images"]
    end

    USER --> ROLLING
    USER --> BGSVC
    USER --> CSVC
    ADMIN --> EKS
    REGISTRY -.-> EKS
    EKS --> NODES
```

### Three Deployment Strategies

| Strategy       | Deployment Approach                                              | Rollback               |
| -------------- | ---------------------------------------------------------------- | ---------------------- |
| Rolling Update | Gradually replaces old Pods with new Pods.                       | Completed and verified |
| Blue-Green     | Switches production traffic between Blue and Green environments. | Completed and verified |
| Canary         | Progressively introduces a new version alongside Stable.         | Completed and verified |

---

## 1. Project Overview

The objective of this project was to implement and understand three commonly used Kubernetes deployment strategies on a real Amazon EKS cluster.

Each strategy was implemented independently, tested through application responses and Kubernetes resources, and documented with terminal and browser screenshots.

### What Was Implemented

- Created and configured an Amazon EKS cluster.
- Connected an EC2 administration server to the cluster.
- Built and pushed application container images to Docker Hub.
- Deployed application versions using Kubernetes Deployments.
- Exposed applications using Kubernetes Services.
- Performed Rolling Updates from V1 to V2.
- Implemented Blue-Green deployment with production traffic switching.
- Implemented Canary deployment using replica-based traffic distribution.
- Verified application versions through HTTP requests.
- Practised and verified rollback for all three strategies.

## 2. Deployment Strategy 1 – Rolling Update

\<details> \<summary>\<strong>View Rolling Update overview\</strong>\</summary>

Rolling Update gradually replaces existing application Pods with new-version Pods without requiring the entire application to stop.

**Implementation highlights:**

- Deployed the initial V1 application.
- Verified running Pods and Kubernetes resources.
- Updated the application to V2.
- Observed the rolling replacement of V1 Pods.
- Verified the new version on EKS and through the browser.
- Inspected rollout history and ReplicaSets.
- Executed rollback and restored V1.

**Documentation:** [Rolling Update README](kubernetes/rolling-update/README.md)

**Screenshots:** `screenshots/rolling-update/`

\</details>

## 3. Deployment Strategy 2 – Blue-Green Deployment

\<details>
\<summary>\<strong>View Blue-Green overview\</strong>\</summary>

Blue-Green deployment maintains two separate application environments. The existing Blue environment continues to serve production traffic while the Green environment runs the new application version.

Production traffic is switched by changing the Kubernetes Service selector.

**Implementation highlights:**

- Deployed the Blue environment using V1.
- Verified Blue Pods and production Service.
- Deployed the Green environment using V2.
- Ran both environments simultaneously.
- Switched the production Service from Blue to Green.
- Verified the new version through the same production endpoint.
- Performed rollback from Green to Blue.
- Verified restored Blue application responses.

**Documentation:** [Blue-Green README](kubernetes/blue-green/README.md)

**Screenshots:** `screenshots/blue-green/`

\</details>

## 4. Deployment Strategy 3 – Canary Deployment

\<details> \<summary>\<strong>View Canary overview\</strong>\</summary>

Canary deployment introduces a new application version alongside the existing Stable version. Replica counts are adjusted to influence the approximate distribution of requests through a shared Kubernetes Service.

**Implementation highlights:**

- Deployed Stable V1 and Canary V2.
- Configured a shared Kubernetes Service.
- Tested different replica configurations.
- Observed Stable and Canary application responses.
- Tested 50 requests with an observed result of 28 Stable and 22 Canary responses.
- Promoted Canary to receive all available Service traffic.
- Performed rollback and restored Stable V1.
- Verified 20 Stable responses after rollback.

**Traffic configurations tested:**

|      Stable |      Canary |      Intended Distribution |
| ----------: | ----------: | -------------------------: |
|  7 replicas |  3 replicas |                      70:30 |
|  5 replicas |  5 replicas |                      50:50 |
|  2 replicas |  8 replicas |                      20:80 |
|  0 replicas | 10 replicas |                100% Canary |
| 10 replicas |  0 replicas | 100% Stable after rollback |

**Important:** These are replica-based approximate distributions, not guaranteed weighted request percentages. A standard Kubernetes Service does not provide exact percentage-based traffic routing.

**Documentation:** [Canary README](kubernetes/canary/README.md)

**Screenshots:** `screenshots/canary/`

\</details>

---

## 5. Technology Stack

| Category                | Technology          |
| ----------------------- | ------------------- |
| Cloud Provider          | Amazon Web Services |
| Kubernetes Platform     | Amazon EKS          |
| Administration Server   | Amazon EC2          |
| Containerization        | Docker              |
| Container Registry      | Docker Hub          |
| Container Orchestration | Kubernetes          |
| Application Runtime     | Node.js             |
| Backend Framework       | Express.js          |
| Operating System        | Ubuntu Linux        |
| Kubernetes CLI          | kubectl             |
| Application Networking  | Kubernetes Services |

## 6. Infrastructure Overview

The project uses Amazon EKS as the Kubernetes platform and an EC2 administration server for cluster management.

**Infrastructure components:**

- Amazon EKS cluster: `advanced-k8s-cluster`
- AWS Region: `ap-south-1`
- EKS worker nodes: Two worker nodes
- Administration server: Ubuntu EC2 instance
- Container registry: Docker Hub
- Kubernetes resources: Deployments, Pods, Services, ReplicaSets, and Endpoints

## 7. Repository Structure

```text
Advanced-Kubernetes-Deployment-Strategies/
│
├── README.md
│
├── application/
│   ├── server.js
│   ├── server-canary.js
│   ├── Dockerfile
│   ├── Dockerfile.bluegreen
│   └── Dockerfile.canary
│
├── kubernetes/
│   │
│   ├── rolling-update/
│   │   ├── README.md
│   │   ├── deployment.yaml
│   │   └── service.yaml
│   │
│   ├── blue-green/
│   │   ├── README.md
│   │   ├── blue-deployment.yaml
│   │   ├── green-deployment.yaml
│   │   └── service.yaml
│   │
│   └── canary/
│       ├── README.md
│       ├── stable-deployment.yaml
│       ├── canary-deployment.yaml
│       └── service.yaml
│
├── argocd/
│
├── jenkins/
│
└── screenshots/
    │
    ├── rolling-update/
    │
    ├── blue-green/
    │
    └── canary/
```

*The tree shows the principal project files and folders; additional manifests and documentation may also be present.*

## 8. Project Screenshots

Each deployment strategy has a dedicated screenshot directory containing architecture or implementation evidence, Kubernetes resource verification, application browser results, and rollback demonstrations.

| Strategy       | Screenshot Directory                            |
| -------------- | ----------------------------------------------- |
| Rolling Update | [View screenshots](screenshots/rolling-update/) |
| Blue-Green     | [View screenshots](screenshots/blue-green/)     |
| Canary         | [View screenshots](screenshots/canary/)         |

For the complete implementation sequence, see the individual strategy README files.

## 9. Project Validation and Results

The following activities were successfully implemented and verified:

- [x] Amazon EKS cluster connectivity.
- [x] Kubernetes worker node verification.
- [x] Docker image deployment from Docker Hub.
- [x] Rolling Update from V1 to V2.
- [x] Rolling Update rollback to V1.
- [x] Blue environment deployment.
- [x] Green environment deployment.
- [x] Production Service selector switching.
- [x] Blue-Green rollback to Blue.
- [x] Stable and Canary deployment.
- [x] Replica-based traffic distribution experiments.
- [x] Canary promotion to 100% of available Service endpoints.
- [x] Canary rollback to Stable V1.
- [x] Browser and API verification.
- [x] Screenshot documentation for all three strategies.

## 10. Project Scope

This project covers the following three Kubernetes deployment strategies:

1. Rolling Update
2. Blue-Green Deployment
3. Canary Deployment

**Progressive Delivery is intentionally excluded from this project.**

The focus is on understanding and implementing these three deployment approaches using Kubernetes Deployments, Services, replica management, application verification, and rollback.

## 11. Key Learnings

Through this hands-on implementation, I gained practical experience with:

- Amazon EKS cluster administration.
- Kubernetes application deployment and lifecycle management.
- Container image versioning and deployment.
- Rolling upgrades and rollout history.
- Blue-Green production traffic switching.
- Canary releases and replica-based traffic distribution.
- Kubernetes Service selectors and endpoints.
- Application version verification.
- Rollback procedures and production recovery.
- Documenting real implementation evidence.

## 12. Author

**Irfan Ahmad**
DevOps Engineer

GitHub: [Irfan-devops1](https://github.com/Irfan-devops1)

**Project:** Advanced Kubernetes Deployment Strategies on AWS EKS

---

*Designed, implemented, tested, and documented by Irfan Ahmad as a hands-on Kubernetes and AWS DevOps portfolio project.*
