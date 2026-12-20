import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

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

prompt = (
    "Translate the following abstract into a very concise version (around 90-100 words). "
    "You MUST preserve and include: "
    "1. Study objective: explore advanced English learners' engagement with mobile devices. "
    "2. Participants: 20 students. "
    "3. Methodology: semi-structured interview, qualitative and quantitative analysis. "
    "4. Findings: heightened awareness vs intuitive/ad hoc classroom use. "
    "Do not include background motivation, citations, or introductory filler. "
    "Abstract to summarize:\n"
    f"{abstract}"
)

inputs = tokenizer(prompt, return_tensors="pt", max_length=512, truncation=True)
outputs = model.generate(
    inputs["input_ids"],
    max_new_tokens=150,
    min_length=60,
    num_beams=4,
    no_repeat_ngram_size=3,
    early_stopping=True
)
summary = tokenizer.decode(outputs[0], skip_special_tokens=True).strip()
print("OUTPUT:")
print(summary)
print("WORD COUNT:", len(summary.split()))
