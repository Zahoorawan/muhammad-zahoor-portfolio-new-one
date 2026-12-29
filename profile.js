/*
  Portfolio facts — one place for the chatbot (browser and server) to read from.
  Keep this in step with index.html. The assistant is told never to invent
  anything beyond what is written here.
*/
export const PROFILE = {
  name: "Muhammad Zahoor",
  firstName: "Muhammad",
  role: "aspiring AI & Generative AI Engineer",
  headline:
    "Aspiring AI & Generative AI Engineer: LLMs, RAG & AI agents; machine learning, deep learning & computer vision; Python, PyTorch, LangChain.",

  // From the LinkedIn profile (27 Dec 2026)
  about:
    "Muhammad Zahoor is an aspiring AI & Generative AI engineer who is passionate about developing intelligent systems, exploring emerging AI technologies and building solutions to real-world problems. His foundation is AI, machine learning, deep learning, Python and computer vision, with hands-on work in PyTorch, scikit-learn, NumPy, Pandas, Matplotlib and Seaborn. He has worked with ANNs, CNNs and RNNs, especially for image classification, predictive modelling and decision-making systems. He is most interested in generative AI and large language models: conversational AI, intelligent assistants and automation, and he wants to deepen his expertise in LLM-based systems. He also has frontend web development experience (React, HTML, CSS), which helps him put models behind user-friendly interfaces.",
  location: "Islamabad, Pakistan",
  openTo: "AI/ML and Generative AI internships, entry-level opportunities and research collaborations",
  email: "",
  contactHow: "the best way to reach him is a message on LinkedIn",
  interests: "Outside tech he plays cricket, football and volleyball.",

  links: {
    linkedin: "https://www.linkedin.com/in/muhammad-zahoor-ai/",
    github: "https://github.com/Zahoorawan",
    earlierPortfolio: "https://muhammad-zahoor-portfolio.vercel.app",
  },

  // { title, what, year, link }
  projects: [
    { title: "FinAI", year: "Dec 2026 to now", link: "https://github.com/Zahoorawan/FINAI",
      what: "his final-year project at Abasyn University: an AI personal finance assistant for Pakistan. It reads bank and wallet SMS, PDF and CSV statements and manual entries into one ledger, categorises spending, forecasts the month, warns about budgets and unusual activity, and answers questions by text, live voice and WhatsApp. Built with Python, FastAPI, PostgreSQL and a React web app." },
    { title: "AI Image Detector v2", year: "Dec 2026 to now", link: "https://github.com/Zahoorawan/AI-image-detector-new",
      what: "tells real photos from images made by today's AI generators (GPT-image, Midjourney 6 and 7, Imagen 3 and 4, Flux, Stable Diffusion 3.5, Ideogram and more). It puts a real-or-AI classifier on a pretrained CLIP ViT-L/14 image encoder, trained on the OpenFake and Tiny-GenImage datasets covering dozens of generators, with JPEG, blur and resize augmentation so it can't cheat on file format. Tested on 20 newer generators it never saw in training, the first version (a linear probe) scores 82.9% balanced accuracy and ROC AUC 0.904, and 82.5% on real and AI images posted to Reddit. It still finds Midjourney 7 and Recraft v3 images hard. A fine-tuned version, training the last 4 CLIP blocks on a GPU, is in progress. It has a Gradio web app and a one-command run script." },
    { title: "AI Image Detector v1", year: "Oct 2026 to now", link: "https://github.com/Zahoorawan/ai-image-detector",
      what: "his first version: a CNN-based image classifier trained on the CIFAKE dataset (small 32 by 32 images from one older Stable Diffusion model) to tell real images from AI-generated ones, in Python." },
    { title: "Industrial Steel Defect Detection", year: "Oct 2026 to now", link: "https://github.com/Zahoorawan/industrial-steel-defect-detection",
      what: "a YOLO and PyTorch computer vision project that detects and boxes six kinds of steel surface defect (crazing, inclusion, patches, pitted surface, rolled-in scale and scratches), with a Streamlit app for uploading images." },
    { title: "CIFAR-10: MLP vs CNN", year: "Oct 2026 to now", link: "https://github.com/Zahoorawan/cifar10-mlp-vs-cnn",
      what: "CIFAR-10 image classification in PyTorch, comparing a basic neural network (MLP) with a convolutional neural network (CNN)." },
  ],
  // No jobs are listed on his LinkedIn yet. { role, company, when, note }
  experience: [],
  // { title, school, when }
  education: [
    { title: "BS Computer Science (grade A)", school: "Abasyn University Islamabad campus", when: "2023 to 2027",
      note: "focused on AI, machine learning, deep learning and computer vision" },
  ],
  // plain strings
  skills: [
    "Generative AI", "Large Language Models (LLMs)", "Retrieval-Augmented Generation (RAG)", "AI Agents", "LangChain",
    "Prompt Engineering", "Fine-tuning", "Transformers", "Hugging Face", "Text Embeddings", "Vector Databases", "NLP",
    "Artificial Intelligence", "Machine Learning", "Deep Learning", "Computer Vision", "PyTorch", "Scikit-learn",
    "ANN", "CNN", "RNN", "Predictive Modelling", "Python", "JavaScript", "React", "HTML5", "CSS3",
    "Pandas", "NumPy", "Matplotlib", "Seaborn", "Data Analysis", "Data Science", "PostgreSQL", "Docker", "Git",
  ],

  site: {
    built: "Hand-built with plain HTML, CSS and JavaScript, no framework or template.",
    design:
      "An all-light, editorial design: white and off-white sections, near-black text and one slate-blue accent, set in Fraunces, Schibsted Grotesk and JetBrains Mono.",
    ideas: [
      "The name in the hero starts as random characters and settles letter by letter, the way a diffusion model turns noise into an image.",
      "Behind the hero, a field of points drifts like noise and snaps into order around the cursor.",
      "The toolkit shows skills the way an AI tokenizer shows text, as coloured tokens with ids.",
    ],
  },
};
