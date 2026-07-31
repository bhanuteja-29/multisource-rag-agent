import os
import shutil

def save_files(file,chat_id):
    upload_dir = f'storage/uploads/{chat_id}'
    os.makedirs(upload_dir,exist_ok=True)

    file_path = os.path.join(upload_dir,file.filename)

    with open(file_path,'wb') as buffer:
        shutil.copyfileobj(file.file,buffer)
    
    return file_path