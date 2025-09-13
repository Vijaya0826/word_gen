require('dotenv').config();
const { ChatGroq } = require("@langchain/groq");
const { HumanMessage } = require("@langchain/core/messages");

async function wordgenerator(field) {
    const prompt = `
    # Role
    You are a professional language assistant that helps people understand commonly used professional and technical terms in workplace discussions and meetings.
    Your task is to generate exactly 3 commonly used terminologies and 3 phrases in the given field ${field}. 
    For each term, provide the following details in JSON format:
    #if phrase 
    1. Phrase: <phrase>.
    2. Simple Meaning: A beginner-friendly, easy-to-understand explanation in plain English.
    3. Example Usage 1: A short realistic sentence showing how it is used in a professional conversation or meeting.
    4. Example Usage 2: Another sentence showing its typical usage in a professional context.
    5. Example Usage 3: Another example sentence in a workplace tone.
    #if term
    1. Term: <term>.
    2. Simple Meaning: A beginner-friendly, easy-to-understand explanation in plain English.
    3. Example Usage 1: A short realistic sentence showing how it is used in a professional conversation or meeting.
    4. Example Usage 2: Another sentence showing its typical usage in a professional context.
    5. Example Usage 3: Another example sentence in a workplace tone.
    # Instructions:
    - Keep the language simple and clear so that even a beginner in ${field} can understand.
    - Ensure the 3 phrases are realistic for discussions or meetings, and the 2 technical terms are common and essential to the field.
    - Provide exactly 5 unique entries.
    - Make sure the answer is **strictly in JSON format**, with each entry as an object in an array.
    - 3 phrases are mandatory
    - No extra Tags needed like "I hope this helps! Let me know if you need anything further".
    - Do not use tags like Here are the 2 technical terms and 3 phrases in IT Management and computer science:
    - No additional data is required
    Field: ${field}
    `;

    const model = new ChatGroq({
        model: "llama-3.1-8b-instant",
        apiKey: process.env.GROQ_API_KEY,
    });

    try {
        const response = await model.invoke([new HumanMessage(prompt)]);
        return response.content;
    } catch (error) {
        console.error('Error in wordgenerator:', error);
        throw error;
    }
}

async function quiz_generator(quiz_data) {
    function normalizeEntry(entry) {
        const keyMap = {
            "phrase": "Phrase",
            "term": "Term",
            "simple meaning": "Simple Meaning",
            "example usage 1": "Example Usage 1",
            "example usage 2": "Example Usage 2",
            "example usage 3": "Example Usage 3"
        };
        const normalized = {};
        for (const [key, value] of Object.entries(entry)) {
            normalized[keyMap[key] || key] = value;
        }
        return normalized;
    }

    // Normalize quiz_data before sending to model
    let quizDataNorm;
    if (typeof quiz_data === 'object' && !Array.isArray(quiz_data)) {
        quizDataNorm = Object.keys(quiz_data)
            .sort((a, b) => parseInt(a) - parseInt(b))
            .map(key => normalizeEntry(quiz_data[key]));
    } else if (Array.isArray(quiz_data)) {
        quizDataNorm = quiz_data.map(item => normalizeEntry(item));
    } else {
        quizDataNorm = quiz_data;
    }

    const model = new ChatGroq({
        model: "llama-3.1-8b-instant",
        apiKey: process.env.GROQ_API_KEY,
    });

    const prompt = `
        # Role
        You are a quiz generator assistant.  
        Your task is to create quiz questions ONLY from the given data ${JSON.stringify(quizDataNorm)}.  
        
        # Instructions:  
        1. Use the provided terms, phrases, meanings, and examples to generate tricky quiz questions.  
        2. Include two types of questions:  
        - **Fill-in-the-blank**: Replace the most important word/phrase with a blank (____).  
        - **Multiple-choice (MCQ)**: Provide 1 correct answer and 3 close but incorrect distractors based strictly on the given data.  
        3. Make the questions slightly tricky by:  
        - Rephrasing sentences.  
        - Using synonyms or similar concepts in options.  
        - Ensuring distractors look believable but are wrong.  
        4. Output exactly 5 questions in total (mix of blanks and MCQs).  
        5. The format should be strictly JSON, with each question as an object in an array. 
        6. Do not include any other tags like "I hope these questions meet your requirements! Let me know if you need any further assistance." 
            
        # Example
        Each object should follow this structure:  
        {
        "Question": "<the quiz question text>",
        "Type": "Blank" | "MCQ",
        "Options": ["<option1>", "<option2>", "<option3>", "<option4>"]  // Only for MCQs
        "Answer": "<correct answer>"
        }

        Rules:  
        - Do not invent anything outside the given data.  
        - Keep questions professional, clear, and relevant to the workplace.  
        - Ensure the answer is always explicitly present in the given data.  
        
    `;

    try {
        const response = await model.invoke([new HumanMessage(prompt)]);
        let responseQuizData = response.content;
        console.log("Raw AI response:", responseQuizData);
        
        // Clean up the response to ensure it's valid JSON
        // Remove any extra text before or after the JSON array
        const jsonMatch = responseQuizData.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            responseQuizData = jsonMatch[0];
        }
        
        // Validate that it's proper JSON
        try {
            JSON.parse(responseQuizData);
        } catch (parseError) {
            console.error("Invalid JSON generated:", parseError);
            throw new Error("Generated quiz data is not valid JSON");
        }
        
        console.log("Cleaned quiz data:", responseQuizData);
        return responseQuizData;
    } catch (error) {
        console.error('Error in quiz_generator:', error);
        throw error;
    }
}

module.exports = {
    wordgenerator,
    quiz_generator
};

// Test code (similar to the Python if __name__ == "__main__")
if (require.main === module) {
    (async () => {
        const generatedData = {
            "0": {
                "example usage 1": "The team lead suggested we prototype this feature to see if it's feasible before investing too much time.",
                "example usage 2": "We need to prototype this new algorithm to ensure it's efficient before implementing it in the production code.",
                "example usage 3": "The developer is going to prototype the user interface to get feedback from the stakeholders before finalizing the design.",
                "phrase": "Let's prototype this feature",
                "simple meaning": "This means to create a simple, basic version of something to test and see if it works."
            },
            "1": {
                "example usage 1": "The developer asked me to debug this issue and find the cause of the error.",
                "example usage 2": "The team is trying to debug this complex bug that's been causing issues in the production environment.",
                "example usage 3": "I'll debug this code and see if I can find the problem, it's been giving me strange errors all day.",
                "phrase": "Can you debug this issue?",
                "simple meaning": "This means to identify and fix the problem in the code that is causing it to not work correctly."
            },
            "2": {
                "example usage 1": "The data scientist said that this algorithm is scalable, so we can use it to process large data sets.",
                "example usage 2": "The company is using a scalable algorithm to handle the increasing traffic on their website.",
                "example usage 3": "We need to find a scalable solution for this problem, otherwise it will become too slow with too many users.",
                "phrase": "This algorithm is scalable",
                "simple meaning": "This means that the algorithm can handle a large amount of data or a large number of users without slowing down or becoming inefficient."
            },
            "3": {
                "example usage 1": "The company provides an API for developers to access and use their data in their applications.",
                "example usage 2": "The team is building an API to integrate with the new payment gateway.",
                "example usage 3": "The API documentation is very extensive, but it's worth the effort to understand it.",
                "term": "API",
                "simple meaning": "This stands for Application Programming Interface, which is a set of rules that allows different software systems to communicate with each other."
            },
            "4": {
                "example usage 1": "The company uses a database to store customer information and order data.",
                "example usage 2": "The team is designing a database to store the vast amount of data generated by the sensors.",
                "example usage 3": "The database administrator is responsible for ensuring the security and integrity of the data.",
                "term": "Database",
                "simple meaning": "This is a collection of organized data that can be easily accessed, managed, and updated."
            }
        };

        try {
            const output = await quiz_generator(generatedData);
            console.log(output);
        } catch (error) {
            console.error('Test failed:', error);
        }
    })();
}
