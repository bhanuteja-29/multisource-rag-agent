def add_metadata(file,chat_id,documents):
    for doc in documents:
        doc.metadata['filename'] = file.filename
        doc.metadata['chat_id'] =  chat_id