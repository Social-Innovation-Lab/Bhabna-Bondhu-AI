"""
RAG (Retrieval-Augmented Generation) system using simple keyword-based search
This indexes public-domain educational texts for context-aware responses

Note: This is a simplified implementation for the prototype.
Can be upgraded to use FAISS + embeddings later for better semantic search.
"""

from typing import List, Tuple


class RAGSystem:
    def __init__(self):
        """
        Initialize the RAG system with simple keyword-based search
        """
        self.documents = []
    
    def add_documents(self, documents: List[str]):
        """
        Add documents to the store
        
        Args:
            documents: List of text documents to index
        """
        if not documents:
            return
        
        self.documents.extend(documents)
    
    def search(self, query: str, k: int = 3) -> List[Tuple[str, float]]:
        """
        Search for relevant documents using keyword matching
        
        Args:
            query: Search query
            k: Number of results to return
            
        Returns:
            List of (document, score) tuples
        """
        if not self.documents:
            return []
        
        query_lower = query.lower()
        query_words = set(query_lower.split())
        
        scored_docs = []
        for doc in self.documents:
            doc_lower = doc.lower()
            doc_words = set(doc_lower.split())
            
            overlap = len(query_words.intersection(doc_words))
            
            if overlap > 0:
                score = overlap / len(query_words)
                scored_docs.append((doc, score))
        
        scored_docs.sort(key=lambda x: x[1], reverse=True)
        
        return scored_docs[:k]
    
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


def load_corpus_files():
    """Load all text files from the corpus directory"""
    import os
    corpus_dir = os.path.join(os.path.dirname(__file__), "data", "corpus")
    documents = []
    
    try:
        for filename in os.listdir(corpus_dir):
            if filename.endswith(".txt"):
                filepath = os.path.join(corpus_dir, filename)
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                    # Split by paragraphs for better chunking
                    paragraphs = [p.strip() for p in content.split('\n\n') if p.strip()]
                    documents.extend(paragraphs)
        
        print(f"✓ Loaded {len(documents)} text chunks from corpus")
    except Exception as e:
        print(f"Warning: Could not load corpus files: {e}")
        # Fallback to sample texts
        documents = load_sample_texts()
    
    return documents


# Initialize RAG system with corpus
rag_system = RAGSystem()
corpus_documents = load_corpus_files()
rag_system.add_documents(corpus_documents)


if __name__ == "__main__":
    print("RAG system initialized with corpus texts")
    
    test_query = "How do plants make food?"
    print(f"\nTest query: {test_query}")
    print("\nRelevant context:")
    print(rag_system.get_context(test_query, k=2))
