---
title: "Kubernetes without getting lost: from Deployment to Service"
description: "A local lab to understand desired state, replicas, communication between Pods and how to diagnose a deployment without touching production."
slug: /en/kubernetes-primer-laboratorio
date: 2026-12-31T02:59:00.000Z
featuredImage: /assets/images/posts/kubernetes-primer-laboratorio.webp
tags: [Kubernetes, Docker, DevOps, Learning]
category: web
---

In 2023, I published an [introduction to Kubernetes on LeanMind](https://leanmind.es/es/blog/introduccion-a-k8s). My objective was to learn how to run an application and understand what appeared in the terminal. Today, I'd approach the exercise a little differently.

Rather than trying to memorise all the kubectl commands, I'd focus on understanding what we want to happen and why Kubernetes tries to make it happen even when something fails.

## The state we want to maintain

Imagine a small web application that should have two running instances.

A **Pod** provides the environment in which one or more containers run. A **Deployment** describes how to deploy and maintain our Pods. A **Service** provides, among other possibilities, a stable address that other applications can use to reach the appropriate Pods.

Here's the important idea: we don't want to manually manage two identical containers. We want to declare two replicas and have Kubernetes try to maintain that state.

## Create a local lab

To try it without touching a shared environment, prepare Docker or another compatible engine, [Minikube](https://minikube.sigs.k8s.io/docs/start/) and [kubectl](https://kubernetes.io/docs/tasks/tools/). We'll use a separate profile and context:

~~~bash
minikube start -p blog-lab --driver=docker
kubectl --context=blog-lab get nodes
kubectl --context=blog-lab create namespace web-lab
~~~

A namespace helps organise resources, but it doesn't replace environment isolation. That's why the example commands also specify the cluster context. Don't run them against a working cluster.

## From command to manifest

Rather than creating a Pod and then adding things from the terminal, let's store the configuration we want to maintain in a file called `web.yaml`.

~~~yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-demo
spec:
  replicas: 2
  selector:
    matchLabels:
      app: web-demo
  template:
    metadata:
      labels:
        app: web-demo
    spec:
      containers:
        - name: web
          image: nginx:alpine
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
---
apiVersion: v1
kind: Service
metadata:
  name: web-demo
spec:
  selector:
    app: web-demo
  ports:
    - port: 80
      targetPort: http
  type: ClusterIP
~~~

Notice the `app: web-demo` label. The Deployment uses it to identify its Pods, and the Service selects the Pods that should receive traffic using the same label. The image uses a general tag to make the lab easy to run. For a reproducible production deployment, I'd pin a version or digest.

~~~bash
kubectl --context=blog-lab -n web-lab apply -f web.yaml
kubectl --context=blog-lab -n web-lab rollout status deployment/web-demo
kubectl --context=blog-lab -n web-lab get deployments,pods,services
~~~

Check that the Deployment has two available replicas. To visit the app from your computer:

~~~bash
kubectl --context=blog-lab -n web-lab port-forward service/web-demo 8080:80
~~~

Open `http://localhost:8080` while the command is running. Port forwarding is a development tool that connects to a selected Pod; it isn't the same as publishing the service on the Internet or testing its full load-balancing behaviour.

## Now let's break something in our lab

Stop port forwarding with Ctrl+C and delete **one** Pod from the Deployment.

~~~bash
POD=$(kubectl --context=blog-lab -n web-lab get pods -l app=web-demo -o jsonpath='{.items[0].metadata.name}')
kubectl --context=blog-lab -n web-lab delete pod "$POD"
kubectl --context=blog-lab -n web-lab get pods -w
~~~

You should see a replacement created. When you're finished observing, Ctrl+C stops the watch. The declared intent remains two replicas, even if there has been an interval with fewer available instances.

You can also change `replicas` from two to three in the manifest and apply it again. This keeps the configuration you want in the file itself.

Not every failure is solved by creating another Pod. If the image doesn't exist or the process keeps failing, Kubernetes can retry, but it cannot fix an application error on its own. To investigate:

~~~bash
kubectl --context=blog-lab -n web-lab describe deployment web-demo
kubectl --context=blog-lab -n web-lab logs -l app=web-demo --tail=20
kubectl --context=blog-lab -n web-lab get events --sort-by=.metadata.creationTimestamp
kubectl --context=blog-lab -n web-lab get endpointslices
~~~

When you've finished the exercise, you can delete the test profile, provided it's the one you created specifically for this lab: `minikube delete -p blog-lab`.

## What would I take away from this?

Kubernetes isn't a collection of magical commands. It's a way to describe and observe systems. If you understand why a Deployment wants to maintain replicas and why a Service needs to select Pods, you've already got two powerful ideas to build on.

I've cross-checked this exercise against the official documentation for [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/), [Services](https://kubernetes.io/docs/concepts/services-networking/service/) and [port forwarding](https://kubernetes.io/docs/tasks/access-application-cluster/port-forward-access-application-cluster/). The outcomes described are the expected lab behaviour, not measurements from a production cluster.
