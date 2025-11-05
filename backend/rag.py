"""
RAG (Retrieval-Augmented Generation) system using FAISS for vector search
This will index public-domain educational texts for context-aware responses
"""

import os
import numpy as np
from typing import List, Tuple
from sentence_transformers import SentenceTransformer

try:
    import faiss
    FAISS_AVAILABLE = True
except ImportError:
    FAISS_AVAILABLE = False
    print("Warning: FAISS not available. RAG functionality will be limited.")


class RAGSystem:
    def __init__(self, embedding_model: str = "all-MiniLM-L6-v2"):
        """
        Initialize the RAG system with FAISS vector store
        
        Args:
            embedding_model: Name of the sentence-transformers model to use
        """
        self.embedding_model = SentenceTransformer(embedding_model)
        self.index = None
        self.documents = []
        self.dimension = 384
        
        if FAISS_AVAILABLE:
            self.index = faiss.IndexFlatL2(self.dimension)
    
    def add_documents(self, documents: List[str]):
        """
        Add documents to the vector store
        
        Args:
            documents: List of text documents to index
        """
        if not documents:
            return
        
        self.documents.extend(documents)
        
        embeddings = self.embedding_model.encode(documents, convert_to_numpy=True)
        
        if FAISS_AVAILABLE and self.index is not None:
            self.index.add(embeddings.astype('float32'))
    
    def search(self, query: str, k: int = 3) -> List[Tuple[str, float]]:
        """
        Search for relevant documents
        
        Args:
            query: Search query
            k: Number of results to return
            
        Returns:
            List of (document, score) tuples
        """
        if not self.documents:
            return []
        
        query_embedding = self.embedding_model.encode([query], convert_to_numpy=True)
        
        if FAISS_AVAILABLE and self.index is not None:
            distances, indices = self.index.search(query_embedding.astype('float32'), k)
            
            results = []
            for idx, distance in zip(indices[0], distances[0]):
                if idx < len(self.documents):
                    results.append((self.documents[idx], float(distance)))
            
            return results
        else:
            return [(self.documents[0], 0.0)] if self.documents else []
    
    def get_context(self, query: str, k: int = 3) -> str:
        """
        Get relevant context for a query as a formatted string
        
        Args:
            query: Search query
            k: Number of documents to retrieve
            
        Returns:
            Formatted context string
        """
        results = self.search(query, k)
        
        if not results:
            return ""
        
        context_parts = []
        for i, (doc, score) in enumerate(results, 1):
            context_parts.append(f"[Source {i}]: {doc}")
        
        return "\n\n".join(context_parts)


def load_sample_texts():
    """
    Load sample public-domain educational texts
    These are simplified, age-appropriate texts for Grades 6-10
    """
    sample_texts = [
        "Gravity is a force that attracts objects toward each other. Earth's gravity pulls everything toward its center, which is why objects fall down when dropped.",
        
        "The water cycle describes how water moves on Earth. Water evaporates from oceans and lakes, forms clouds, falls as rain or snow, and flows back to the oceans.",
        
        "Photosynthesis is the process by which plants make their own food using sunlight, water, and carbon dioxide. Plants take in CO2 and release oxygen.",
        
        "The scientific method is a process for testing ideas. It includes: making observations, forming a hypothesis, conducting experiments, analyzing results, and drawing conclusions.",
        
        "Atoms are the building blocks of matter. Everything around us is made of atoms. An atom has a nucleus containing protons and neutrons, surrounded by electrons.",
        
        "Evolution is the process by which living things change over time. Species adapt to their environment through natural selection.",
        
        "The Earth revolves around the Sun once per year, and rotates on its axis once per day. This rotation causes day and night.",
        
        "Democracy is a form of government where citizens have the power to choose their leaders through voting. It values freedom, equality, and participation.",
        
        "Shakespeare wrote 37 plays and 154 sonnets. His works explore themes of love, ambition, jealousy, betrayal, and the complexity of human nature.",
        
        "The Socratic method involves asking questions to encourage critical thinking and illuminate ideas. It helps students discover knowledge through dialogue.",
        
        "Chemical reactions involve the rearrangement of atoms to form new substances. Mass is conserved in chemical reactions.",
        
        "Friction is a force that opposes motion between two surfaces in contact. It slows down moving objects and produces heat.",
        
        "Ecosystems are communities of living organisms interacting with their physical environment. Energy flows through ecosystems via food chains.",
        
        "The periodic table organizes elements by their atomic number and properties. Elements in the same column have similar characteristics.",
        
        "Climate and weather are different. Weather is the day-to-day conditions, while climate is the average pattern over many years."
    ]
    
    return sample_texts


rag_system = RAGSystem()
sample_texts = load_sample_texts()
rag_system.add_documents(sample_texts)


if __name__ == "__main__":
    print("RAG system initialized with sample texts")
    
    test_query = "How do plants make food?"
    print(f"\nTest query: {test_query}")
    print("\nRelevant context:")
    print(rag_system.get_context(test_query, k=2))
