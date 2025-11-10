# AWS Deployment Environment

This guide walks through containerizing the NestJS backend and Vite frontend and deploying them to AWS using ECS Fargate with load balancers and Supabase as the managed database.

## 1. Prerequisites

- AWS account with IAM permissions for ECS, ECR, IAM, CloudWatch, and Certificate Manager.
- AWS CLI v2 configured (`aws configure`).
- Docker and Docker Compose.
- Supabase project already provisioned with tables (`backend/supabase/schema.sql`).

## 2. Build Images Locally

```bash
# Backend
docker build -t clinic-login-backend:latest backend

# Frontend
docker build -t clinic-login-frontend:latest frontend
```

To test locally:

```bash
docker compose -f docker-compose.deploy.yml up --build
```

## 3. Push Images to Amazon ECR

1. Create repositories:
   ```bash
   aws ecr create-repository --repository-name clinic-login-backend
   aws ecr create-repository --repository-name clinic-login-frontend
   ```
2. Authenticate Docker:
   ```bash
   aws ecr get-login-password --region <REGION> | \
     docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com
   ```
3. Tag and push:

   ```bash
   docker tag clinic-login-backend:latest <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/clinic-login-backend:latest
   docker tag clinic-login-frontend:latest <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/clinic-login-frontend:latest

   docker push <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/clinic-login-backend:latest
   docker push <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/clinic-login-frontend:latest
   ```

## 4. Provision ECS Fargate

1. **Create a VPC** (if you don’t already have one) with public subnets.
2. **Create a security group** allowing inbound HTTP/HTTPS traffic and outbound internet.
3. **Create task execution role** with the AWS managed policy `AmazonECSTaskExecutionRolePolicy`.
4. **Create task definition** (Fargate launch type):
   - Container 1: Backend
     - Image: `<ACCOUNT_ID>.dkr.ecr.../clinic-login-backend:latest`
     - Port 3000
     - Env vars:
       - `SUPABASE_URL`
       - `SUPABASE_SERVICE_ROLE_KEY`
       - `PORT=3000`
   - Container 2: Frontend
     - Image: `<ACCOUNT_ID>.dkr.ecr.../clinic-login-frontend:latest`
     - Port 80
     - Env vars:
       - `VITE_API_BASE_URL=https://<backend-domain-or-internal-service>`
5. **Create an Application Load Balancer**:
   - Listener 80/443 → Target group for frontend container.
   - Optional: second target group for backend if you want public API access. Otherwise keep backend in private subnets and expose via API Gateway or internal NLB.
6. **Create ECS service** with desired count ≥1, attach to load balancer target groups.

### Private Backend, Public Frontend (Recommended)

- Place backend in private subnets, expose via internal target group.
- Configure frontend to call the backend through an internal ALB DNS name or API Gateway/VPC Link.

### Public Backend (Simpler)

- Attach backend container to a target group on port 3000, add listener rule `/api/*` forwarding to backend. Update frontend `VITE_API_BASE_URL` to `https://your-domain/api`.

## 5. SSL / Domains

- Request certificate in AWS Certificate Manager.
- Attach certificate to the ALB HTTPS listener.
- Update DNS (Route 53 or external provider) to point to the ALB.

## 6. CI/CD (Optional)

- Create GitHub Action or AWS CodePipeline to build and push Docker images on commit.
- Update ECS service using the new image tags.

Example GitHub Action snippet (backend):

```yaml
- name: Build backend image
  run: docker build -t backend:latest backend
- name: Push to ECR
  run: |
    docker tag backend:latest $ECR_REGISTRY/clinic-login-backend:$GITHUB_SHA
    docker push $ECR_REGISTRY/clinic-login-backend:$GITHUB_SHA
```

## 7. Environment Variables Recap

| Component | Variable                    | Value                |
| --------- | --------------------------- | -------------------- |
| Backend   | `SUPABASE_URL`              | Supabase project URL |
| Backend   | `SUPABASE_SERVICE_ROLE_KEY` | Service role secret  |
| Backend   | `PORT`                      | `3000`               |
| Frontend  | `VITE_API_BASE_URL`         | Public backend URL   |

Store secrets in AWS Systems Manager Parameter Store or AWS Secrets Manager and reference them in the task definition.

## 8. Monitoring & Scaling

- Enable CloudWatch logs in the task definition for both containers.
- Configure auto-scaling policies based on CPU/Memory.
- Set CloudWatch alarms for errors or high latency.

## 9. Post-Deployment Checklist

- Run the clinic signup flow; ensure Supabase records are created.
- Confirm login flow works and the frontend serves correctly over HTTPS.
- Implement RLS policies in Supabase before production.
- Rotate Supabase keys and store them securely.

This setup gives you a containerized, portable environment that can run on ECS Fargate (or any Docker-compatible AWS service). Adjust networking/security layout per your compliance requirements.
