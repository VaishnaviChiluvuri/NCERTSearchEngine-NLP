import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from nltk.corpus import wordnet
from sentence_transformers import SentenceTransformer
import string
import spacy

# Download all required NLTK resources
for pkg in [
    'stopwords', 'wordnet', 'punkt', 'punkt_tab',
    'averaged_perceptron_tagger', 'averaged_perceptron_tagger_eng'
]:
    nltk.download(pkg, quiet=True)


# Load models
nlp = spacy.load("en_core_web_sm")
embedder = SentenceTransformer('all-MiniLM-L6-v2')
stop_words = set(stopwords.words('english'))
lemmatizer = WordNetLemmatizer()

def get_wordnet_pos(treebank_tag):
    if treebank_tag.startswith('J'):
        return wordnet.ADJ
    elif treebank_tag.startswith('V'):
        return wordnet.VERB
    elif treebank_tag.startswith('N'):
        return wordnet.NOUN
    elif treebank_tag.startswith('R'):
        return wordnet.ADV
    else:
        return wordnet.NOUN

def preprocess_text(text: str) -> str:
    # Lowercasing
    text = text.lower()
    
    # NLP pipeline for NER and POS tagging
    doc = nlp(text)
    
    # Tokenization and Stopword removal (using nltk punkt)
    tokens = nltk.word_tokenize(text)
    tokens = [t for t in tokens if t not in stop_words and t not in string.punctuation]
    
    # POS Tagging and Lemmatization
    pos_tags = nltk.pos_tag(tokens)
    lemmatized = [lemmatizer.lemmatize(word, get_wordnet_pos(tag)) for word, tag in pos_tags]
    
    return " ".join(lemmatized)

def get_synonyms(word: str):
    synonyms = set()
    for syn in wordnet.synsets(word):
        for l in syn.lemmas():
            synonyms.add(l.name().replace('_', ' '))
    return list(synonyms)

def expand_query(query: str) -> str:
    # simple expansion
    tokens = preprocess_text(query).split()
    expanded = set(tokens)
    for token in tokens:
        syns = get_synonyms(token)
        # pick a few synonyms
        expanded.update(syns[:2])
    return " ".join(expanded)

def get_embedding(text: str):
    return embedder.encode(text)

