---
title: "迷わないKubernetes入門：DeploymentからServiceまで"
description: "本番環境に触れずに、あるべき状態、レプリカ、Pod間の通信、デプロイの調査方法を理解するためのローカル演習。"
slug: /ja/kubernetes-primer-laboratorio
date: 2026-12-31T02:59:00.000Z
featuredImage: /assets/images/posts/kubernetes-primer-laboratorio.webp
tags: [Kubernetes, Docker, DevOps, 学習]
category: web
---

2023年にLeanMindで[Kubernetesの入門記事](https://leanmind.es/es/blog/introduccion-a-k8s)を書きました。当時の目標はアプリを立ち上げ、ターミナルに表示されるものを少しずつ理解することでした。今なら、少し違う形で取り組むと思います。

kubectlのコマンドをすべて暗記することから始めるのではなく、何を実現したいのか、そして何かが壊れてもKubernetesがなぜその状態を保とうとするのかを理解することに集中します。

## 維持したい状態

小さなウェブアプリを2つのインスタンスで動かしているとしましょう。

**Pod**は、一つまたは複数のコンテナが実行される環境を提供します。**Deployment**はPodの配置や維持方法を定義します。**Service**は、例えばほかのアプリケーションが対象のPodにアクセスするための安定したアドレスを提供します。

大切なのは、同じコンテナを2つ手作業で管理したいのではなく、レプリカ数を2と宣言し、Kubernetesにその状態を維持してもらうことです。

## ローカルに演習環境を作る

共有環境に触れずに試せるよう、Dockerまたは互換性のあるエンジン、[Minikube](https://minikube.sigs.k8s.io/docs/start/)、[kubectl](https://kubernetes.io/docs/tasks/tools/)を準備します。専用のプロファイルとコンテキストを使いましょう。

~~~bash
minikube start -p blog-lab --driver=docker
kubectl --context=blog-lab get nodes
kubectl --context=blog-lab create namespace web-lab
~~~

Namespaceはリソースの整理に役立ちますが、環境の分離の代わりになるものではありません。そのため、以下のコマンドではクラスターのコンテキストも明示しています。業務で使用しているクラスターでは実行しないでください。

## コマンドからマニフェストへ

Podを作ってからターミナルで機能を一つずつ追加するのではなく、維持したい構成を`web.yaml`というファイルに記述します。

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

`app: web-demo`というラベルに注目してください。Deploymentはこのラベルを使って自身のPodを識別し、Serviceは同じラベルでトラフィックの転送先となるPodを選択します。演習では実行しやすいよう、イメージの一般的なタグを使っています。本番で再現性のあるデプロイを行う場合は、バージョンまたはダイジェストを固定したいところです。

~~~bash
kubectl --context=blog-lab -n web-lab apply -f web.yaml
kubectl --context=blog-lab -n web-lab rollout status deployment/web-demo
kubectl --context=blog-lab -n web-lab get deployments,pods,services
~~~

Deploymentでレプリカが2つ利用可能になっていることを確認します。自分のPCからアプリにアクセスするには、次のようにします。

~~~bash
kubectl --context=blog-lab -n web-lab port-forward service/web-demo 8080:80
~~~

コマンドを実行したまま、`http://localhost:8080`を開きます。ポートフォワーディングは選択されたPodへの接続を行う開発用の機能です。Serviceをインターネットに公開したり、負荷分散全体を確認したりすることとは異なります。

## 演習環境で一つ壊してみよう

Ctrl+Cでポートフォワーディングを終了し、DeploymentのPodを**一つ**削除します。

~~~bash
POD=$(kubectl --context=blog-lab -n web-lab get pods -l app=web-demo -o jsonpath='{.items[0].metadata.name}')
kubectl --context=blog-lab -n web-lab delete pod "$POD"
kubectl --context=blog-lab -n web-lab get pods -w
~~~

代わりのPodが作られる様子を確認できるはずです。確認が終わったらCtrl+Cで監視を停止します。一時的に利用可能なインスタンスが減ったとしても、宣言したレプリカ数は2のままです。

マニフェストの`replicas`を2から3に変更して、もう一度適用することもできます。こうすれば、望んでいる構成をファイルに残せます。

ただし、Podを作り直せばすべての障害が解決するわけではありません。イメージが存在しない場合やプロセスが失敗し続ける場合、Kubernetesは再試行できますが、アプリケーションの不具合そのものを直せるわけではありません。調査するには、例えば次のコマンドを使います。

~~~bash
kubectl --context=blog-lab -n web-lab describe deployment web-demo
kubectl --context=blog-lab -n web-lab logs -l app=web-demo --tail=20
kubectl --context=blog-lab -n web-lab get events --sort-by=.metadata.creationTimestamp
kubectl --context=blog-lab -n web-lab get endpointslices
~~~

演習を終えたら、今回作った専用プロファイルであることを確認して、`minikube delete -p blog-lab`で削除できます。

## この演習から何を持ち帰るか

Kubernetesは魔法のコマンドの集まりではありません。システムを記述し、観察するための仕組みです。Deploymentがレプリカを維持する理由と、ServiceがPodを選択する理由が分かれば、次に進むための強力な考え方を二つ身につけたことになります。

この演習は公式の[Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)、[Service](https://kubernetes.io/docs/concepts/services-networking/service/)、[ポートフォワーディング](https://kubernetes.io/docs/tasks/access-application-cluster/port-forward-access-application-cluster/)のドキュメントと照合しています。説明した結果は演習で期待される動作であり、本番クラスターで計測した結果ではありません。
