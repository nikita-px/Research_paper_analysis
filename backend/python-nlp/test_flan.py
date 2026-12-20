import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import re
import spacy

nlp = spacy.load("en_core_web_sm")
model_name = "google/flan-t5-base"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForSeq2SeqLM.from_pretrained(model_name)

abstract = (
    "The paper discusses the results of a study which explored advanced learners of English "
    "engagement with their mobile devices to develop learning experiences that meet their "
    "needs and goals as foreign language learners. The data were collected from 20 students "
    "by means of a semi-structured interview. The gathered data were subjected to "
    "qualitative and quantitative analysis. The results of the study demonstrated that, on "
    "the one hand, some subjects manifested heightened awareness relating to the advantageous "
    "role of mobile devices in their learning endeavors, their ability to reach for suitable "
    "tools and retrieve necessary information so as to achieve their goals, meet their needs "
    "and adjust their learning of English to their personal learning styles, and on the other, "
    "a rather intuitive and/or ad hoc use of their mobile devices in the classroom."
)

def test_prompt(prompt, target_words):
    inputs = tokenizer(prompt, return_tensors="pt", max_length=512, truncation=True)
    source_words = len(abstract.split())
    effective_target = min(target_words, int(source_words * 1.25))
    max_tokens = int(effective_target * 1.35) + 15
    min_tokens = max(20, min(int(effective_target * 0.8), int(source_words * 0.9)))
    
    outputs = model.generate(
        inputs["input_ids"],
        max_new_tokens=max_tokens,
        min_length=min_tokens,
        num_beams=4,
        no_repeat_ngram_size=3,
        early_stopping=True
    )
    summary = tokenizer.decode(outputs[0], skip_special_tokens=True).strip()
    print(f"\n--- TARGET {target_words} WORDS ---")
    print("WORDS:", len(summary.split()))
    print("OUTPUT:", summary)

# Let's test the current prompt used in app.py:
prompt_template = (
    "Rewrite and summarize strictly the following paper Abstract content. "
    "Do not include any background introduction about mobile devices, smartphones, tablet computers, technology trends, or general motivation. "
    "Do not include any research questions, literature review details, citations, or section headings. "
    "Ensure the summary covers the complete structure: Study objective, Participants (including sample size e.g. 20 students, description), Research method, Data collection method (e.g. semi-structured interviews), Analysis method (qualitative and quantitative), Key findings, and Final conclusion. "
    "Merge similar findings into single concise sentences and eliminate all repetition. "
    "Abstract content: {content}"
)

p1 = prompt_template.format(content=abstract)
test_prompt(p1, 100)
test_prompt(p1, 200)
