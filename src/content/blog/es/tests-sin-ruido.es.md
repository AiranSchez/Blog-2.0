---
title: "Tests sin ruido: menos datos, más intención"
description: "Una revisión de mi antiguo artículo sobre tests con Pandas: expresar el caso de negocio sin esconderlo detrás de fixtures enormes ni perder cobertura."
slug: /es/tests-sin-ruido
date: 2026-12-31T02:58:00.000Z
featuredImage: /assets/images/posts/tests-sin-ruido.webp
tags: [Testing, TDD, Python, Pandas, Refactoring]
category: data
---

En octubre de 2022 escribí en LeanMind [Limpia tus tests con Kalia Vanish](https://leanmind.es/es/blog/limpia-tus-tests-con-kalia-vanish). La idea era quitar de los tests todos esos datos que aparecen porque alguien copió otro caso de prueba, no porque fueran necesarios.

Sigo pensando que es una buena práctica. Pero con el tiempo me he dado cuenta de que hay una distinción importante: limpiar un test no significa hacer desaparecer todas las comprobaciones. Significa conseguir que quien lo lea pueda entender qué comportamiento estamos protegiendo.

## Un ejemplo pequeño en Pandas

Imaginemos que nuestro informe debe devolver los identificadores de los productos disponibles. Para este ejemplo, los identificadores son números enteros y la columna `available` contiene booleanos.

~~~python
import pandas as pd


def available_products(inventory: pd.DataFrame) -> pd.DataFrame:
    return (
        inventory.loc[inventory["available"], ["product_id"]]
        .reset_index(drop=True)
    )
~~~

Es una función pequeña que filtra filas y selecciona una columna. Ahora bien, el inventario real podría contener el nombre, el color, el precio y veinte columnas más. ¿Necesitamos todas ellas para probar la regla anterior?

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

Al leer el given ya se entiende el caso: dos productos disponibles y uno que no lo está. El then comprueba el contenido y la estructura del informe. He optado por una comparación exacta porque en este ejemplo trabajamos con identificadores enteros, no con cálculos de coma flotante.

La función [assert_frame_equal](https://pandas.pydata.org/docs/reference/api/pandas.testing.assert_frame_equal.html) permite comparar DataFrames con mensajes de error que ayudan a localizar sus diferencias, incluyendo tipos de datos.

## No confundir menos ruido con menos cobertura

¿Qué pasa si no hay ningún producto disponible? ¿Y si el inventario trae columnas que no deberían acabar en el informe? Son dos comportamientos distintos. En lugar de meterlos todos en el primer test, podemos expresarlos por separado.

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

El segundo test es el lugar adecuado para incluir `colour`: aquí importa precisamente que no aparezca en el resultado. Si en otro caso necesitamos conservar los tipos, los nulos o el orden, deberíamos decidir qué forma parte de nuestro contrato y probarlo.

No utilizaría `check_dtype=False` o `check_like=True` por defecto para que las pruebas pasen. Si el orden no importa o dos tipos son realmente equivalentes para nuestro dominio, perfecto. Pero conviene que sea una decisión explícita.

## ¿Y los builders?

En mi artículo anterior sugería utilizar valores por defecto para no repetir datos irrelevantes. Sigue siendo una opción cuando construir un objeto válido es costoso.

Lo que no haría es crear una factoría enorme por cada objeto de nuestro sistema. Si en un test se necesitan dos campos, construirlos directamente puede ser la opción más sencilla. Un builder merece la pena cuando elimina repetición real y permite ver con claridad qué se está variando.

Tampoco ocultaría el resultado esperado dentro de un helper que reproduce la misma lógica que queremos probar. Es muy fácil escribir dos veces el mismo error y que el test se quede verde.

Mi regla para revisar un test es preguntarme: si mañana falla, ¿podré saber qué comportamiento se ha roto sin abrir diez ficheros? Si la respuesta es no, probablemente todavía hay algo que podemos mejorar.
