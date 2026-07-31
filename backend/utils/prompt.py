def give_prompt(context,query):
    prompt = f"""
        You are a study assistant.

        Answer ONLY the user's question.

        Be concise.

        Use the context below.

        If the answer is not present,
        say "I could not find that information."

        Context:
        {context}

        Question:
        {query}

        Answer:
        """
    return prompt