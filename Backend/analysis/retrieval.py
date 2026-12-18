import re
import math

from collections import Counter


# Text preprocessing

def tokenize(text):

    words = re.findall(
        r"[a-z0-9]+(?:[.+#-][a-z0-9]+)*\+*#?",
        text.lower()
    )

    stop_words = {
        "the", "is", "a", "an", "and",
        "or", "of", "in", "to", "for",
        "with", "on", "at", "by", "from",
        "what", "how", "do", "does", "my",
        "i", "am", "are", "this", "that",
        "have", "has", "me", "you", "your"
    }

    return [
        word for word in words
        if word not in stop_words
    ]


# Document chunking

def chunk_text(text, chunk_size=150, overlap=30):

    if not text or not text.strip():
        return []

    if chunk_size <= 0 or not 0 <= overlap < chunk_size:
        raise ValueError("Invalid chunk configuration.")

    words = text.split()

    chunks = []

    start = 0

    while start < len(words):

        end = min(
            start + chunk_size,
            len(words)
        )

        chunks.append(
            " ".join(words[start:end])
        )

        if end == len(words):
            break

        start += chunk_size - overlap

    return chunks


# Prepare source documents

def prepare_documents(resume_text, jobs):

    documents = []

    resume_chunks = chunk_text(resume_text)

    for index, chunk in enumerate(resume_chunks):

        documents.append({
            "source": "Resume",
            "chunk_id": index + 1,
            "text": chunk,
        })

    for job_number, job in enumerate(jobs, start=1):

        job_text = (
            f"Job Title: {job['job_title']}\n"
            f"Company: {job.get('company_name', '')}\n"
            f"Description: {job['description']}"
        )

        job_chunks = chunk_text(job_text)

        for index, chunk in enumerate(job_chunks):

            documents.append({
                "source": f"Job #{job_number}",
                "chunk_id": index + 1,
                "text": chunk,
            })

    return documents


# Calculate inverse document frequency

def calculate_idf(tokenized_documents):

    total_documents = len(tokenized_documents)

    document_frequency = Counter()

    for tokens in tokenized_documents:

        document_frequency.update(set(tokens))

    idf = {}

    for word, count in document_frequency.items():

        idf[word] = math.log(
            (1 + total_documents) / (1 + count)
        ) + 1

    return idf


# Generate TF-IDF vectors

def create_tfidf_vector(tokens, idf):

    word_frequency = Counter(tokens)

    vector = {}

    for word, count in word_frequency.items():

        if word in idf:

            vector[word] = count * idf[word]

    return vector


# Calculate cosine similarity

def cosine_similarity(vector1, vector2):

    common_words = set(vector1) & set(vector2)

    dot_product = sum(
        vector1[word] * vector2[word]
        for word in common_words
    )

    magnitude1 = math.sqrt(
        sum(value ** 2 for value in vector1.values())
    )

    magnitude2 = math.sqrt(
        sum(value ** 2 for value in vector2.values())
    )

    if magnitude1 == 0 or magnitude2 == 0:
        return 0.0

    return dot_product / (magnitude1 * magnitude2)


# Retrieve relevant document chunks

def retrieve_relevant_chunks(
    question,
    documents,
    top_k=3
):

    if not question or not question.strip():
        raise ValueError("Question cannot be empty.")

    if not documents:
        return []

    if top_k < 1:
        raise ValueError("top_k must be positive.")

    tokenized_documents = [
        tokenize(document["text"])
        for document in documents
    ]

    idf = calculate_idf(tokenized_documents)

    question_vector = create_tfidf_vector(
        tokenize(question),
        idf
    )

    ranked_documents = []

    for document, tokens in zip(
        documents,
        tokenized_documents
    ):

        document_vector = create_tfidf_vector(
            tokens,
            idf
        )

        score = cosine_similarity(
            question_vector,
            document_vector
        )

        ranked_documents.append({
            "source": document["source"],
            "chunk_id": document["chunk_id"],
            "text": document["text"],
            "similarity": round(score, 4),
        })

    ranked_documents.sort(
        key=lambda item: item["similarity"],
        reverse=True
    )

    selected_chunks = []

    source_counts = {}

    for document in ranked_documents:

        source = document["source"]

        count = source_counts.get(source, 0)

        if count < top_k:

            selected_chunks.append(document)

            source_counts[source] = count + 1

    return selected_chunks


# Build context for Gemini

def build_context(chunks):

    context_parts = []

    for chunk in chunks:

        source = chunk["source"]

        chunk_id = chunk["chunk_id"]

        text = chunk["text"]

        context_parts.append(
            f"[{source} - Chunk {chunk_id}]\n{text}"
        )

    return "\n\n".join(context_parts)

