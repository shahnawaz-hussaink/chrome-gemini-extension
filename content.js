

// console.log("CONTENT SCRIPT RUNNING");

// function getArticle() {
//   const article = document.querySelector("article");
//   if (article) {
//     return article.innerText;
//   }

//   const paragraphs = Array.from(document.querySelectorAll("p"));
//   return paragraphs.map(p => p.innerText).join("\n");
// }

// chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
//   if (req.type === "GET_ARTICLE_TEXT") {
//     const text = getArticle();
//     sendResponse({ text });
//   }
//   return true;
// });


console.log("CONTENT SCRIPT RUNNING");

function getArticle() {
  const article = document.querySelector("article");
  if (article && article.innerText.trim().length > 50) {
    return article.innerText;
  }

  const paragraphs = Array.from(document.querySelectorAll("p"))
    .map(p => p.innerText.trim())
    .filter(text => text.length > 30);

  return paragraphs.join("\n\n");
}

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.type === "GET_ARTICLE_TEXT") {
    try {
      const text = getArticle();
      sendResponse({ text });
    } catch (err) {
      sendResponse({ text: "" });
    }
  }
  return true; // keeps message channel open safely
});
