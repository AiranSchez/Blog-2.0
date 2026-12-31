---
title: "Tests without noise: less data, more intent"
description: "Revisiting my old article about Pandas tests: express the business case without hiding it behind huge fixtures or losing coverage."
slug: /en/tests-sin-ruido
date: 2026-12-31T02:58:00.000Z
featuredImage: /assets/images/posts/tests-sin-ruido.webp
tags: [Testing, TDD, Python, Pandas, Refactoring]
category: data
---

In October 2022, I wrote [Clean your tests with Kalia Vanish for LeanMind](https://leanmind.es/es/blog/limpia-tus-tests-con-kalia-vanish). The idea was to remove all the data that ends up in a test because someone copied another case, rather than because it was necessary.

I still think it's good practice. But over time I've noticed an important distinction: cleaning up a test doesn't mean making all the assertions disappear. It means making the behaviour we're protecting understandable to the person reading it.

## A small Pandas example

Imagine that our report must return the identifiers of available products. For this example, the identifiers are integers and the `available` column contains booleans.

~~~python
import pandas as pd


def available_products(inventory: pd.DataFrame) -> pd.DataFrame:
    return (
        inventory.loc[inventory["available"], ["product_id"]]
        .reset_index(drop=True)
    )
~~~

It's a small function that filters rows and selects a column. A real inventory could contain a name, colour, price and twenty other columns. Do we need all of them to test the rule above?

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

The given already tells the story: two available products and one that isn't. The then checks the report's contents and structure. I've chosen an exact comparison because we're working with integer identifiers here, not floating-point calculations.

[assert_frame_equal](https://pandas.pydata.org/docs/reference/api/pandas.testing.assert_frame_equal.html) compares DataFrames with error messages that help identify their differences, including data types.

## Don't confuse less noise with less coverage

What if no products are available? And what if the inventory contains columns that shouldn't end up in the report? Those are two distinct behaviours. Rather than cramming both into the first test, we can express them separately.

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

The second test is the right place to include `colour`: what matters here is precisely that it doesn't appear in the result. If we need to preserve types, nulls or ordering in another case, we should decide what belongs to our contract and test it.

I wouldn't use `check_dtype=False` or `check_like=True` by default to make the tests pass. If order doesn't matter or two types really are equivalent in our domain, fine. But that should be an explicit decision.

## What about builders?

In my previous article I suggested using default values so that we don't keep repeating irrelevant data. It's still an option when constructing a valid object is expensive.

What I wouldn't do is create a huge factory for every object in the system. If a test needs two fields, building them directly might be the simplest option. A builder is worthwhile when it removes real repetition and makes it clear what is being varied.

Nor would I hide the expected result in a helper that reproduces the same logic we're testing. It's remarkably easy to write the same error twice and still get a green test.

My rule when reviewing a test is to ask: if it fails tomorrow, will I be able to tell which behaviour broke without opening ten files? If the answer is no, there's probably still something we can improve.
