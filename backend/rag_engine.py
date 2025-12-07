"""
RAG Engine for Restaurant Knowledge Base (Simplified version without heavy dependencies)
"""
import os

class RAGEngine:
    """Simple RAG engine using keyword matching for knowledge retrieval"""
    
    def __init__(self, knowledge_base_dir='knowledge_base'):
        self.knowledge_base_dir = knowledge_base_dir
        self.documents = []
        self.load_documents()
    
    def load_documents(self):
        """Load all documents from knowledge base directory"""
        if not os.path.exists(self.knowledge_base_dir):
            os.makedirs(self.knowledge_base_dir)
            return
        
        for filename in os.listdir(self.knowledge_base_dir):
            if filename.endswith('.txt'):
                filepath = os.path.join(self.knowledge_base_dir, filename)
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                    chunks = self.chunk_text(content)
                    self.documents.extend(chunks)
        
        print(f"✅ Loaded {len(self.documents)} document chunks from knowledge base")
    
    def chunk_text(self, text, chunk_size=300):
        """Split text into chunks"""
        sentences = text.split('.')
        chunks = []
        current_chunk = ""
        
        for sentence in sentences:
            sentence = sentence.strip()
            if not sentence:
                continue
            
            if len(current_chunk) + len(sentence) < chunk_size:
                current_chunk += sentence + ". "
            else:
                if current_chunk:
                    chunks.append(current_chunk.strip())
                current_chunk = sentence + ". "
        
        if current_chunk:
            chunks.append(current_chunk.strip())
        
        return chunks
    
    def retrieve(self, query, top_k=3):
        """Retrieve relevant documents using keyword matching"""
        if not self.documents:
            return []
        
        query_words = set(query.lower().split())
        scored_docs = []
        
        for doc in self.documents:
            doc_words = set(doc.lower().split())
            score = len(query_words & doc_words)
            if score > 0:
                scored_docs.append((score, doc))
        
        scored_docs.sort(reverse=True, key=lambda x: x[0])
        return [doc for _, doc in scored_docs[:top_k]]
    
    def get_context(self, query, top_k=3):
        """Get formatted context for responses"""
        relevant_docs = self.retrieve(query, top_k)
        
        if not relevant_docs:
            return ""
        
        context = ""
        for i, doc in enumerate(relevant_docs, 1):
            context += f"{doc}\n\n"
        
        return context.strip()
