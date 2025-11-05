"""
RAG (Retrieval-Augmented Generation) system using FAISS for semantic search
Chunks corpus files into 800-1200 tokens with 150 token overlap
"""

import os
import glob
import json
import pickle
import numpy as np
from typing import List, Dict
import tiktoken

# Optional: Try to import FAISS, fall back to keyword search if not available
try:
    import faiss
    FAISS_AVAILABLE = True
except ImportError:
    FAISS_AVAILABLE = False
    print("Warning: FAISS not available, falling back to keyword search")


class RAGSystem:
    def __init__(self, corpus_dir: str = None, index_dir: str = None):
        """
        Initialize RAG system with FAISS-based semantic search
        
        Args:
            corpus_dir: Directory containing .txt files
            index_dir: Directory to store FAISS index and metadata
        """
        if corpus_dir is None:
            corpus_dir = os.path.join(os.path.dirname(__file__), "data", "corpus")
        if index_dir is None:
            index_dir = os.path.join(os.path.dirname(__file__), "data", "models")
        
        self.corpus_dir = corpus_dir
        self.index_dir = index_dir
        self.index_path = os.path.join(index_dir, "faiss_index.bin")
        self.meta_path = os.path.join(index_dir, "meta.json")
        
        self.encoder = tiktoken.get_encoding("cl100k_base")
        self.index = None
        self.chunks = []
        self.use_faiss = FAISS_AVAILABLE
        
    def count_tokens(self, text: str) -> int:
        """Count tokens in text"""
        return len(self.encoder.encode(text))
    
    def chunk_text(self, text: str, source: str, chunk_size: int = 1000, overlap: int = 150) -> List[Dict]:
        """
        Chunk text into overlapping segments
        
        Args:
            text: Text to chunk
            source: Source file name
            chunk_size: Target chunk size in tokens
            overlap: Token overlap between chunks
            
        Returns:
            List of chunk dictionaries
        """
        tokens = self.encoder.encode(text)
        chunks = []
        
        start = 0
        while start < len(tokens):
            end = min(start + chunk_size, len(tokens))
            chunk_tokens = tokens[start:end]
            chunk_text = self.encoder.decode(chunk_tokens)
            
            chunks.append({
                'text': chunk_text.strip(),
                'source': source,
                'token_count': len(chunk_tokens),
                'start_token': start
            })
            
            # Move start position with overlap
            start += chunk_size - overlap
        
        return chunks
    
    def load_corpus(self) -> List[Dict]:
        """Load and chunk all .txt files from corpus directory"""
        all_chunks = []
        
        if not os.path.exists(self.corpus_dir):
            print(f"Warning: Corpus directory not found: {self.corpus_dir}")
            return all_chunks
        
        txt_files = glob.glob(os.path.join(self.corpus_dir, "*.txt"))
        
        for filepath in txt_files:
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    text = f.read()
                
                source_name = os.path.basename(filepath)
                chunks = self.chunk_text(text, source_name, chunk_size=1000, overlap=150)
                all_chunks.extend(chunks)
                
                print(f"✓ Loaded {len(chunks)} chunks from {source_name}")
            except Exception as e:
                print(f"Error loading {filepath}: {e}")
        
        return all_chunks
    
    def build_simple_embeddings(self, chunks: List[Dict]) -> np.ndarray:
        """
        Build simple TF-IDF style embeddings (fallback when FAISS not available)
        """
        from sklearn.feature_extraction.text import TfidfVectorizer
        
        texts = [chunk['text'] for chunk in chunks]
        vectorizer = TfidfVectorizer(max_features=384, stop_words='english')
        embeddings = vectorizer.fit_transform(texts).toarray().astype('float32')
        
        # Store vectorizer for query embedding
        self.vectorizer = vectorizer
        
        return embeddings
    
    def build_index(self):
        """Build FAISS index from corpus files"""
        print("Building RAG index...")
        
        # Load and chunk corpus
        self.chunks = self.load_corpus()
        
        if not self.chunks:
            print("Warning: No chunks loaded from corpus")
            return
        
        if self.use_faiss:
            try:
                # Build simple embeddings (in production, use OpenAI embeddings)
                embeddings = self.build_simple_embeddings(self.chunks)
                
                # Create FAISS index
                dimension = embeddings.shape[1]
                self.index = faiss.IndexFlatL2(dimension)
                self.index.add(embeddings)
                
                # Save index and metadata
                os.makedirs(self.index_dir, exist_ok=True)
                faiss.write_index(self.index, self.index_path)
                
                with open(self.meta_path, 'w') as f:
                    json.dump({
                        'chunk_count': len(self.chunks),
                        'dimension': dimension,
                        'chunks': self.chunks
                    }, f)
                
                print(f"✓ FAISS index built with {len(self.chunks)} chunks")
            except Exception as e:
                print(f"Error building FAISS index: {e}")
                print(f"✓ Fallback: Keyword index built with {len(self.chunks)} chunks")
        else:
            # Build TF-IDF embeddings even without FAISS for better keyword search
            try:
                self.build_simple_embeddings(self.chunks)
            except:
                pass
            print(f"✓ Keyword index built with {len(self.chunks)} chunks")
    
    def ensure_index(self):
        """Load existing index or build new one"""
        if self.use_faiss and os.path.exists(self.index_path) and os.path.exists(self.meta_path):
            try:
                # Load existing FAISS index
                self.index = faiss.read_index(self.index_path)
                
                with open(self.meta_path, 'r') as f:
                    meta = json.load(f)
                    self.chunks = meta['chunks']
                
                # Rebuild vectorizer for queries
                if self.chunks:
                    self.build_simple_embeddings(self.chunks)
                
                print(f"✓ Loaded existing FAISS index with {len(self.chunks)} chunks")
                return
            except Exception as e:
                print(f"Error loading FAISS index: {e}, rebuilding...")
        
        # Build new index (works with or without FAISS)
        self.build_index()
    
    def retrieve(self, query: str, k: int = 4) -> List[Dict]:
        """
        Retrieve top-k relevant chunks for a query
        
        Args:
            query: Search query
            k: Number of chunks to retrieve
            
        Returns:
            List of chunk dictionaries with 'text' and 'source'
        """
        if not self.chunks:
            return []
        
        if self.use_faiss and self.index is not None:
            # FAISS search
            query_embedding = self.vectorizer.transform([query]).toarray().astype('float32')
            distances, indices = self.index.search(query_embedding, min(k, len(self.chunks)))
            
            results = []
            for idx in indices[0]:
                if idx < len(self.chunks):
                    results.append(self.chunks[idx])
            
            return results
        else:
            # Fallback to keyword search
            query_lower = query.lower()
            query_words = set(query_lower.split())
            
            scored_chunks = []
            for chunk in self.chunks:
                chunk_lower = chunk['text'].lower()
                chunk_words = set(chunk_lower.split())
                
                overlap = len(query_words.intersection(chunk_words))
                if overlap > 0:
                    score = overlap / len(query_words)
                    scored_chunks.append((chunk, score))
            
            scored_chunks.sort(key=lambda x: x[1], reverse=True)
            return [chunk for chunk, score in scored_chunks[:k]]
    
    def get_context(self, query: str, k: int = 4) -> str:
        """
        Get formatted context string for LLM
        
        Args:
            query: Search query
            k: Number of chunks to retrieve
            
        Returns:
            Formatted context string
        """
        results = self.retrieve(query, k)
        
        if not results:
            return ""
        
        context_parts = []
        for i, chunk in enumerate(results, 1):
            context_parts.append(f"[Source {i} - {chunk['source']}]:\n{chunk['text']}")
        
        return "\n\n".join(context_parts)


# Global instance
rag_system = RAGSystem()


if __name__ == "__main__":
    # Test the RAG system
    rag_system.build_index()
    
    test_query = "What is virtue and how do we achieve it?"
    print(f"\nTest query: {test_query}")
    print("\nRetrieved context:")
    print(rag_system.get_context(test_query, k=2))
