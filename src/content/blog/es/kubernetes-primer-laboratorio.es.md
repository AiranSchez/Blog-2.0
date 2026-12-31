---
title: "Kubernetes sin perderse: del Deployment al Service"
description: "Un laboratorio local para entender el estado deseado, las réplicas, la comunicación entre pods y cómo diagnosticar un despliegue sin tocar producción."
slug: /es/kubernetes-primer-laboratorio
date: 2026-12-31T02:59:00.000Z
featuredImage: /assets/images/posts/kubernetes-primer-laboratorio.webp
tags: [Kubernetes, Docker, DevOps, Aprendizaje]
category: web
---

En 2023 publiqué una [introducción a Kubernetes en LeanMind](https://leanmind.es/es/blog/introduccion-a-k8s). Mi objetivo era aprender a levantar una aplicación y entender lo que aparecía en la terminal. Hoy plantearía el ejercicio de una forma algo diferente.

No empezaría intentando aprenderme todos los comandos de kubectl. Me centraría en entender qué queremos que ocurra y por qué Kubernetes intenta que ocurra, incluso si algo falla.

## El estado que queremos mantener

Vamos a imaginar una pequeña aplicación web de la que queremos mantener dos instancias.

Un **Pod** proporciona el entorno en el que se ejecutan uno o varios contenedores. Un **Deployment** describe cómo desplegar y mantener nuestros Pods. Un **Service** aporta, entre otras posibilidades, una dirección estable desde la que otras aplicaciones pueden llegar a los Pods correspondientes.

Aquí está la idea importante: no queremos administrar manualmente dos contenedores idénticos. Queremos declarar dos réplicas y que Kubernetes intente mantener ese estado.

## Crear un laboratorio local

Para probarlo sin tocar ningún entorno compartido, prepara Docker u otro motor compatible, [Minikube](https://minikube.sigs.k8s.io/docs/start/) y [kubectl](https://kubernetes.io/docs/tasks/tools/). Utilizaremos un perfil y un contexto separados:

~~~bash
minikube start -p blog-lab --driver=docker
kubectl --context=blog-lab get nodes
kubectl --context=blog-lab create namespace web-lab
~~~

El namespace ayuda a ordenar recursos, pero no sustituye al aislamiento del entorno. Por eso los comandos de los ejemplos indican también el contexto del clúster. No los ejecutes sobre un clúster de trabajo.

## Del comando al manifiesto

En lugar de crear un Pod y después ir añadiendo cosas desde la terminal, guardemos la configuración que queremos mantener en un fichero llamado `web.yaml`.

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

Fíjate en la etiqueta `app: web-demo`. El Deployment la utiliza para identificar sus Pods y el Service la utiliza para seleccionar a qué Pods dirigir el tráfico. La imagen está etiquetada de forma general para facilitar el laboratorio. En un despliegue reproducible de producción fijaría una versión o un digest.

~~~bash
kubectl --context=blog-lab -n web-lab apply -f web.yaml
kubectl --context=blog-lab -n web-lab rollout status deployment/web-demo
kubectl --context=blog-lab -n web-lab get deployments,pods,services
~~~

Comprueba que el Deployment tiene sus dos réplicas disponibles. Para visitar la aplicación desde tu ordenador:

~~~bash
kubectl --context=blog-lab -n web-lab port-forward service/web-demo 8080:80
~~~

Abre `http://localhost:8080` mientras el comando sigue en ejecución. El reenvío de puertos es una herramienta de desarrollo que conecta con un Pod seleccionado; no equivale a publicar el servicio en Internet ni a comprobar el balanceo completo.

## Ahora, rompamos algo en nuestro laboratorio

Cierra el port-forward con Ctrl+C y elimina **un** Pod del Deployment.

~~~bash
POD=$(kubectl --context=blog-lab -n web-lab get pods -l app=web-demo -o jsonpath='{.items[0].metadata.name}')
kubectl --context=blog-lab -n web-lab delete pod "$POD"
kubectl --context=blog-lab -n web-lab get pods -w
~~~

Deberías observar cómo se crea un sustituto. Al terminar, Ctrl+C detiene la observación. La intención declarada sigue siendo tener dos réplicas, aunque haya habido un intervalo con menos instancias disponibles.

También puedes modificar `replicas` en el manifiesto de dos a tres y volver a aplicarlo. Así conservas la configuración que deseas en el propio fichero.

No todos los fallos se resuelven creando otro Pod. Si la imagen no existe o el proceso sigue fallando, Kubernetes puede reintentarlo, pero no puede arreglar por sí mismo un error de la aplicación. Para investigar:

~~~bash
kubectl --context=blog-lab -n web-lab describe deployment web-demo
kubectl --context=blog-lab -n web-lab logs -l app=web-demo --tail=20
kubectl --context=blog-lab -n web-lab get events --sort-by=.metadata.creationTimestamp
kubectl --context=blog-lab -n web-lab get endpointslices
~~~

Al terminar el ejercicio puedes eliminar el perfil de prueba, siempre que sea el que has creado para este laboratorio: `minikube delete -p blog-lab`.

## ¿Qué me llevaría de todo esto?

Kubernetes no es una colección de comandos mágicos. Es una manera de describir y observar sistemas. Si entiendes por qué un Deployment quiere mantener réplicas y por qué un Service necesita seleccionar Pods, ya tienes dos ideas muy potentes para continuar.

He contrastado este ejercicio con la documentación oficial de [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/), [Services](https://kubernetes.io/docs/concepts/services-networking/service/) y [port forwarding](https://kubernetes.io/docs/tasks/access-application-cluster/port-forward-access-application-cluster/). Las salidas que describo son las esperadas del laboratorio, no mediciones de un clúster de producción.
