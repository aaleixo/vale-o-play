"""Gera o SQL de carga inicial do Supabase a partir dos YAML do repositório.

Uso: python3 gerar-carga.py <pasta guia/ do repositório> > carga-inicial.sql
Lê taxonomia.yaml, perfis/*.yaml e titulos/*.yaml. Fichas com `exemplo: true`
ficam de fora. Precisa de PyYAML.
"""
import glob
import os
import sys

import yaml


def q(v):
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return str(v)
    if isinstance(v, list):
        return "array[" + ", ".join(q(x) for x in v) + "]::text[]" if v else "null"
    return "'" + str(v).replace("'", "''") + "'"


def main(guia):
    out = ["-- Carga inicial gerada por gerar-carga.py a partir dos YAML do repositório.",
           "-- Rodar uma vez, depois de esquema-proposto.sql, no SQL Editor do Supabase.",
           "begin;"]
    tax = yaml.safe_load(open(os.path.join(guia, "taxonomia.yaml"), encoding="utf-8"))
    for e in tax["escala"]:
        out.append(f"insert into escala values ({q(e['valor'])}, {q(e['nome'])}, {q(e['descricao'])});")
    for v in tax["veredictos"]:
        out.append(f"insert into veredictos values ({q(v['id'])}, {q(v['minimo'])}, {q(v['nome'])});")
    for i, c in enumerate(tax["categorias"]):
        out.append(f"insert into categorias values ({q(c['id'])}, {q(c['nome'])}, {i});")
        for t in c["tags"]:
            out.append(f"insert into tags values ({q(t['id'])}, {q(c['id'])}, {q(t['nome'])}, "
                       f"{q(t['definicao'])}, {q(t['polaridade'])});")

    for f in sorted(glob.glob(os.path.join(guia, "perfis", "*.yaml"))):
        p = yaml.safe_load(open(f, encoding="utf-8"))
        out.append(f"insert into perfis values ({q(p['id'])}, {q(p['nome'])}, {q(p.get('publico'))}, "
                   f"{q(p.get('ordem', 0))}, {q(p['k'])});")
        linhas = {}
        for tag, peso in (p.get("pesos") or {}).items():
            linhas.setdefault(tag, {})["peso"] = peso
        for tag, bonus in (p.get("bonus") or {}).items():
            linhas.setdefault(tag, {})["bonus"] = bonus
        for tag in p.get("bloqueios") or []:
            linhas.setdefault(tag, {})["bloqueada"] = True
        for tag, d in linhas.items():
            out.append(f"insert into perfil_tags values ({q(p['id'])}, {q(tag)}, {q(d.get('peso'))}, "
                       f"{q(d.get('bonus'))}, {q(d.get('bloqueada', False))});")

    cols = ["id", "exemplo", "titulo_br", "titulo_original", "tipo", "ano", "wikidata_id", "tmdb_id",
            "tmdb_poster", "sinopse", "direcao", "criacao", "elenco", "generos", "pais", "duracao_min",
            "temporadas", "classind", "escopo", "avaliado_por", "avaliado_em", "status", "conversa",
            "nota_pendente"]
    for f in sorted(glob.glob(os.path.join(guia, "titulos", "*.yaml"))):
        d = yaml.safe_load(open(f, encoding="utf-8"))
        if d.get("exemplo"):
            continue
        if d.get("status") == "rascunho":
            d["status"] = "assistido"
        d.setdefault("exemplo", False)
        d.setdefault("nota_pendente", False)
        d["avaliado_em"] = str(d["avaliado_em"])
        qual = d.get("qualidade") or {}
        valores = [q(d.get(c)) for c in cols] + [q(qual.get("nota")), q(qual.get("resumo"))]
        out.append(f"insert into obras({', '.join(cols)}, qualidade_nota, qualidade_resumo) "
                   f"values ({', '.join(valores)});")
        for url in d.get("fontes") or []:
            out.append(f"insert into fontes values ({q(d['id'])}, {q(url)});")
        for t in d.get("tags") or []:
            out.append(f"insert into obra_tags values ({q(d['id'])}, {q(t['tag'])}, {q(t['intensidade'])});")
            for e in t["evidencias"]:
                out.append("insert into evidencias(obra_id, tag_id, onde, descricao, fonte_url) values "
                           f"({q(d['id'])}, {q(t['tag'])}, {q(e['onde'])}, {q(e['descricao'])}, {q(e.get('fonte'))});")
    out.append("commit;")
    print("\n".join(out))


if __name__ == "__main__":
    main(sys.argv[1])
