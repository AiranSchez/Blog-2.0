---
title: "ノイズのないテスト：データを減らし、意図を伝える"
description: "Pandasのテストについて書いた過去の記事を振り返り、巨大なfixtureに埋もれることなく、業務ルールを表現し、カバレッジを保つ方法を考える。"
slug: /ja/tests-sin-ruido
date: 2026-12-31T02:58:00.000Z
featuredImage: /assets/images/posts/tests-sin-ruido.webp
tags: [テスト, TDD, Python, Pandas, リファクタリング]
category: data
---

2022年10月にLeanMindで[テストをきれいにするKalia Vanishという記事](https://leanmind.es/es/blog/limpia-tus-tests-con-kalia-vanish)を書きました。必要だから存在しているのではなく、別のテストケースからコピーしたことで残り続けているデータを取り除こう、という内容です。

今でも良いプラクティスだと思っています。ただ、時間が経つにつれて、大切な区別があることに気づきました。テストをきれいにすることは、確認項目をすべて消すことではありません。読む人が、何の振る舞いを守ろうとしているのか理解できるようにすることです。

## Pandasで考える小さな例

在庫がある商品のIDをレポートに出すことを想像してください。この例では、商品IDは整数で、`available`列には真偽値が入ります。

~~~python
import pandas as pd


def available_products(inventory: pd.DataFrame) -> pd.DataFrame:
    return (
        inventory.loc[inventory["available"], ["product_id"]]
        .reset_index(drop=True)
    )
~~~

行を絞り込み、一つの列を選択する小さな関数です。ところが実際の在庫データには、商品名、色、価格、そのほか20列もあるかもしれません。このルールをテストするために、それらすべてが必要でしょうか？

~~~python
from pandas.testing import assert_frame_equal


def test_returns_only_available_products():
    # Given
    inventory = pd.DataFrame({
        "product_id": [101, 102, 103],
        "available": [True, False, True],
    })

    # When
    report = available_products(inventory)

    # Then
    expected = pd.DataFrame({"product_id": [101, 103]})
    assert_frame_equal(report, expected, check_exact=True)
~~~

Givenを読んだだけで、在庫がある商品が2つ、ない商品が1つだと分かります。Thenではレポートの内容と構造を検証しています。この例は浮動小数点の計算ではなく整数のIDを扱うため、厳密な比較を指定しました。

[assert_frame_equal](https://pandas.pydata.org/docs/reference/api/pandas.testing.assert_frame_equal.html)を使うと、DataFrame同士を比較し、データ型を含む違いを分かりやすいエラーメッセージで確認できます。

## ノイズを減らすことと、カバレッジを減らすことは別

では在庫がある商品が一つもない場合はどうでしょうか。また、在庫データにレポートへ含めるべきではない列がある場合は？ それぞれ異なる振る舞いです。最初のテストに詰め込むのではなく、個別に表現できます。

~~~python
def test_returns_an_empty_report_when_no_products_are_available():
    inventory = pd.DataFrame({
        "product_id": [101],
        "available": [False],
    })

    report = available_products(inventory)

    expected = pd.DataFrame({
        "product_id": pd.Series(dtype="int64"),
    })
    assert_frame_equal(report, expected, check_exact=True)


def test_ignores_columns_outside_the_report():
    inventory = pd.DataFrame({
        "product_id": [101],
        "available": [True],
        "colour": ["blue"],
    })

    report = available_products(inventory)

    expected = pd.DataFrame({"product_id": [101]})
    assert_frame_equal(report, expected, check_exact=True)
~~~

2番目のテストでは、`colour`を入れる意味があります。その列が結果に含まれないこと自体が、確認したい振る舞いだからです。別のケースで型、欠損値、順序を維持する必要があるなら、何が仕様の一部なのかを判断してテストすべきです。

テストを通すためだけに、デフォルトで`check_dtype=False`や`check_like=True`を指定することは避けたいです。順序が重要でなかったり、二つの型が業務上本当に同等だったりするなら問題ありません。ただし、明確な判断であるべきです。

## Builderはどうする？

以前の記事では、無関係なデータを何度も書かなくて済むように、デフォルト値を使うことを提案しました。有効なオブジェクトを作るのに手間がかかる場合には、今でも有効な選択肢です。

一方で、システム内のすべてのオブジェクトに巨大なFactoryを作るつもりはありません。テストに二つのフィールドしか必要がないなら、直接書くのが最もシンプルなこともあります。Builderは、実際の繰り返しをなくし、変化させたい値が明確になるときに価値があります。

期待値を、テストしたいロジックと同じ処理をするヘルパーの中に隠すことも避けたいです。同じ間違いを二度書いて、テストが通ってしまうことがあるからです。

僕はテストをレビューするとき、「明日これが失敗したら、10個のファイルを開かずに、どんな振る舞いが壊れたのか分かるだろうか？」と考えます。答えがノーなら、まだ改善できるところがあるのかもしれません。
