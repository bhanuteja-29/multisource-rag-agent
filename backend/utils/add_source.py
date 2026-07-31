def add_source(docs):
    seen = set()
    sources = []

    for doc in docs:
        source = (
            doc.metadata.get("filename"),
            doc.metadata.get("page")
        )

        if source not in seen:
            seen.add(source)

            sources.append({
                "file": source[0],
                "page": source[1]
            })
    return sources