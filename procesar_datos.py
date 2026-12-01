import json
import pandas as pd
import numpy as np

ARCHIVO_EXCEL = "DATOS ESTUDIO ESTRES_Nunoa_2026.xlsx"
ARCHIVO_SALIDA_JS = "datos.js"

def limpiar_valor(v):
    if pd.isna(v):
        return None
    if isinstance(v, (np.integer, int)):
        return int(v)
    if isinstance(v, (np.floating, float)):
        return round(float(v), 6)
    return str(v).strip()

def construir_dataset():
    # 1. Hoja Lectura
    df_lec = pd.read_excel(ARCHIVO_EXCEL, sheet_name="Lectura")
    etapas = [
        {"etapa": limpiar_valor(df_lec.iloc[i, 0]), "numero": limpiar_valor(df_lec.iloc[i, 1]), "criterio": limpiar_valor(df_lec.iloc[i, 2])}
        for i in range(2, 9)
    ]
    guia_hojas = [
        {"hoja": limpiar_valor(df_lec.iloc[i, 0]), "poblacion": limpiar_valor(df_lec.iloc[i, 1]), "contenido": limpiar_valor(df_lec.iloc[i, 2])}
        for i in range(14, 20)
    ]

    # 2. Hoja Perfil y respuestas
    df_per = pd.read_excel(ARCHIVO_EXCEL, sheet_name="Perfil y respuestas")
    perfil = [
        {
            "caracteristica": limpiar_valor(df_per.iloc[i, 0]),
            "categoria": limpiar_valor(df_per.iloc[i, 1]),
            "n": limpiar_valor(df_per.iloc[i, 2]),
            "total": limpiar_valor(df_per.iloc[i, 3]),
            "fraccion": limpiar_valor(df_per.iloc[i, 4]),
        }
        for i in range(2, 14)
    ]
    rendimiento_p6 = [
        {
            "puntaje": limpiar_valor(df_per.iloc[i, 0]),
            "n": limpiar_valor(df_per.iloc[i, 1]),
            "total": limpiar_valor(df_per.iloc[i, 2]),
            "fraccion": limpiar_valor(df_per.iloc[i, 3]),
        }
        for i in range(19, 30)
    ]
    aprendizajes = [
        {
            "dimension": limpiar_valor(df_per.iloc[i, 0]),
            "nada": limpiar_valor(df_per.iloc[i, 1]),
            "poco": limpiar_valor(df_per.iloc[i, 2]),
            "moderadamente": limpiar_valor(df_per.iloc[i, 3]),
            "bastante": limpiar_valor(df_per.iloc[i, 4]),
            "mucho": limpiar_valor(df_per.iloc[i, 5]),
            "n": limpiar_valor(df_per.iloc[i, 6]),
            "media": limpiar_valor(df_per.iloc[i, 7]),
        }
        for i in range(35, 39)
    ]
    intensidad_p12 = [
        {
            "nivel": limpiar_valor(df_per.iloc[i, 0]),
            "n": limpiar_valor(df_per.iloc[i, 1]),
            "total": limpiar_valor(df_per.iloc[i, 2]),
            "fraccion": limpiar_valor(df_per.iloc[i, 3]),
        }
        for i in range(44, 49)
    ]

    # 3. Hoja Ítems SISCO
    df_sisco = pd.read_excel(ARCHIVO_EXCEL, sheet_name="Ítems SISCO")
    items_sisco = [
        {
            "item": limpiar_valor(df_sisco.iloc[i, 0]),
            "dimension": limpiar_valor(df_sisco.iloc[i, 1]),
            "descripcion": limpiar_valor(df_sisco.iloc[i, 2]),
            "nunca": limpiar_valor(df_sisco.iloc[i, 3]),
            "casi_nunca": limpiar_valor(df_sisco.iloc[i, 4]),
            "rara_vez": limpiar_valor(df_sisco.iloc[i, 5]),
            "algunas_veces": limpiar_valor(df_sisco.iloc[i, 6]),
            "casi_siempre": limpiar_valor(df_sisco.iloc[i, 7]),
            "siempre": limpiar_valor(df_sisco.iloc[i, 8]),
            "total": limpiar_valor(df_sisco.iloc[i, 9]),
            "media": limpiar_valor(df_sisco.iloc[i, 10]),
            "fraccion_frecuente": limpiar_valor(df_sisco.iloc[i, 11]),
        }
        for i in range(2, 23)
    ]

    # 4. Hoja Baremos
    df_bar = pd.read_excel(ARCHIVO_EXCEL, sheet_name="Baremos")
    baremo_sisco = [
        {
            "nivel": limpiar_valor(df_bar.iloc[i, 0]),
            "rango_pct": limpiar_valor(df_bar.iloc[i, 1]),
            "suma_min": limpiar_valor(df_bar.iloc[i, 2]),
            "suma_max": limpiar_valor(df_bar.iloc[i, 3]),
            "n": limpiar_valor(df_bar.iloc[i, 4]),
            "total": limpiar_valor(df_bar.iloc[i, 5]),
            "fraccion": limpiar_valor(df_bar.iloc[i, 6]),
        }
        for i in range(2, 5)
    ]
    tramos_ref = [
        {
            "medida": limpiar_valor(df_bar.iloc[i, 0]),
            "tramo": limpiar_valor(df_bar.iloc[i, 1]),
            "minimo": limpiar_valor(df_bar.iloc[i, 2]),
            "maximo": limpiar_valor(df_bar.iloc[i, 3]),
            "n": limpiar_valor(df_bar.iloc[i, 4]),
            "total": limpiar_valor(df_bar.iloc[i, 5]),
            "fraccion": limpiar_valor(df_bar.iloc[i, 6]),
        }
        for i in range(10, 16)
    ]
    percentiles = [
        {
            "medida": limpiar_valor(df_bar.iloc[i, 0]),
            "n": limpiar_valor(df_bar.iloc[i, 1]),
            "p10": limpiar_valor(df_bar.iloc[i, 2]),
            "p25": limpiar_valor(df_bar.iloc[i, 3]),
            "p50": limpiar_valor(df_bar.iloc[i, 4]),
            "p75": limpiar_valor(df_bar.iloc[i, 5]),
            "p90": limpiar_valor(df_bar.iloc[i, 6]),
        }
        for i in range(21, 28)
    ]

    # 5. Hoja Descriptivos
    df_desc = pd.read_excel(ARCHIVO_EXCEL, sheet_name="Descriptivos")
    descriptivos = [
        {
            "medida": limpiar_valor(df_desc.iloc[i, 0]),
            "n": limpiar_valor(df_desc.iloc[i, 1]),
            "media": limpiar_valor(df_desc.iloc[i, 2]),
            "de": limpiar_valor(df_desc.iloc[i, 3]),
            "minimo": limpiar_valor(df_desc.iloc[i, 4]),
            "p25": limpiar_valor(df_desc.iloc[i, 5]),
            "mediana": limpiar_valor(df_desc.iloc[i, 6]),
            "p75": limpiar_valor(df_desc.iloc[i, 7]),
            "maximo": limpiar_valor(df_desc.iloc[i, 8]),
            "alfa": limpiar_valor(df_desc.iloc[i, 9]),
        }
        for i in range(2, 9)
    ]

    # 6. Hoja Normalidad
    df_norm = pd.read_excel(ARCHIVO_EXCEL, sheet_name="Normalidad")
    normalidad = [
        {
            "medida": limpiar_valor(df_norm.iloc[i, 0]),
            "n": limpiar_valor(df_norm.iloc[i, 1]),
            "unicos": limpiar_valor(df_norm.iloc[i, 2]),
            "w": limpiar_valor(df_norm.iloc[i, 3]),
            "p_w": limpiar_valor(df_norm.iloc[i, 4]),
            "d": limpiar_valor(df_norm.iloc[i, 5]),
            "p_d": limpiar_valor(df_norm.iloc[i, 6]),
            "asimetria": limpiar_valor(df_norm.iloc[i, 7]),
        }
        for i in range(2, 9)
    ]

    # 7. Hoja Correlaciones
    df_corr = pd.read_excel(ARCHIVO_EXCEL, sheet_name="Correlaciones")
    spearman = [
        {
            "par": limpiar_valor(df_corr.iloc[i, 0]),
            "n": limpiar_valor(df_corr.iloc[i, 1]),
            "rho": limpiar_valor(df_corr.iloc[i, 2]),
            "ic_inf": limpiar_valor(df_corr.iloc[i, 3]),
            "ic_sup": limpiar_valor(df_corr.iloc[i, 4]),
            "p_bilateral": limpiar_valor(df_corr.iloc[i, 5]),
            "p_holm": limpiar_valor(df_corr.iloc[i, 6]),
        }
        for i in range(2, 8)
    ]
    kendall = [
        {
            "par": limpiar_valor(df_corr.iloc[13, 0]),
            "n": limpiar_valor(df_corr.iloc[13, 1]),
            "tau_b": limpiar_valor(df_corr.iloc[13, 2]),
            "p_bilateral": limpiar_valor(df_corr.iloc[13, 3]),
        }
    ]

    dataset = {
        "meta": {
            "institucion": "IESTP Nuñoa",
            "fecha_encuesta": "18/11/2026",
            "fecha_reanalisis": "26/11/2026",
            "instrumento": "Inventario SISCO SV-21 (Barraza-Macías, 2018)",
        },
        "lectura": {"etapas": etapas, "guia_hojas": guia_hojas},
        "perfil_respuestas": {
            "perfil": perfil,
            "rendimiento_p6": rendimiento_p6,
            "aprendizajes": aprendizajes,
            "intensidad_p12": intensidad_p12,
        },
        "items_sisco": items_sisco,
        "baremos": {
            "baremo_sisco": baremo_sisco,
            "tramos_ref": tramos_ref,
            "percentiles": percentiles,
        },
        "descriptivos": descriptivos,
        "normalidad": normalidad,
        "correlaciones": {"spearman": spearman, "kendall": kendall},
    }

    with open(ARCHIVO_SALIDA_JS, "w", encoding="utf-8") as f:
        f.write("window.ESTUDIO_DATA = ")
        json.dump(dataset, f, ensure_ascii=False, indent=2)
        f.write(";\n")
    print(f"Archivo '{ARCHIVO_SALIDA_JS}' generado correctamente con las 7 hojas.")

if __name__ == "__main__":
    construir_dataset()