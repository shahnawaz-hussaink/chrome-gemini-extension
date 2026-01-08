document.getElementById("summarize").addEventListener("click", () => {
    const resultDiv = document.getElementById("result");
    const summaryType = document.getElementById("summary-type").value;

    resultDiv.innerHTML = '<div class="loader"></div>';

    chrome.storage.sync.get(["geminiAPI_key"], ({ geminiAPI_key }) => {
        if (!geminiAPI_key) {
            resultDiv.innerText = "No API key set!";
            return;
        }

        chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
            chrome.tabs.sendMessage(
                tab.id,
                { type: "GET_ARTICLE_TEXT" },
                async (response) => {
                    console.log("POPUP GOT RESPONSE:", response);
                    if (!response || typeof response.text !== "string") {
    resultDiv.innerText = "Couldn't extract any text from article.";
    return;
}


                    try {
                        const summary = await getGeminiSummary(
                            response.text,
                            summaryType,
                            geminiAPI_key
                        );
                        resultDiv.innerText = summary;
                    } catch (err) {
                        resultDiv.innerText = err.message;
                    }
                }
                

            );
        });
    });
});

async function getGeminiSummary(rawText, type, api) {
    // Gemini 1.5 Flash has a 1M token context window, so you can likely raise this limit
    // significantly (e.g., to 100,000+ chars) without issues.
    const maxText = 100000; 
    const text =
        rawText.length > maxText ? rawText.slice(0, maxText) + "..." : rawText;

    const promptMap = {
        brief: `Summarize in 2-3 sentences:\n\n${text}`,
        detailed: `Give a detailed summary of this article:\n\n${text}`,
        bullets: `Give the summary in bullet points:\n\n${text}`
    };

    const prompt = promptMap[type] || promptMap.brief;

    try {
        // FIX: Removed the newline before "?key=${api}"
        // UPDATED: Using 'v1beta' is often more reliable for newer models like 1.5-flash, 
        // though 'v1' usually works too.
        const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${api}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.2 }
                })
            }
        );

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `API Error: ${res.status}`);
        }

        const data = await res.json();
        return (
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "No summary generated."
        );
    } catch (error) {
        console.error("Gemini Summary Error:", error);
        return "Error generating summary.";
    }
}