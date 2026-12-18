const buildFileName = require("../utils/buildFileName");
const { buildFrontMatter, oneLine } = require("../utils/buildFrontMatter");

var getJobPostsFromGCArticles = async function (lang) {
    let url = lang == "en" ? process.env.GC_ARTICLES_ENDPOINT_EN + "job?markdown=true&_embed" : process.env.GC_ARTICLES_ENDPOINT_FR + "job?markdown=true&_embed"
    return await fetch(url)
    .then(response => response.json())
    .then(
        data => {
            let files = [];
            for (p in data) {
                let post = data[p]
                const out = buildFrontMatter([
                    ["layout", "job-posting"],
                    ["type", "section"],
                    ["title", oneLine(post.title.rendered), "QUOTE_SINGLE"],
                    ["description", oneLine(post.excerpt.rendered).trimStart(), "BLOCK_FOLDED"],
                    ["archived", post.meta.gc_job_archived === true],
                    ["translationKey", oneLine(post.slug)],
                    ["leverId", oneLine(post.meta.gc_lever_id)],
                ]) + "\n" + post.content.rendered + "\n";
        
                let slug = buildFileName(post.title.rendered + `- ${post.meta.gc_lever_id}`);
                
                files.push({body: out, fileName: slug + ".md"})
              }
              
              return files;
        }
    )
}

module.exports = getJobPostsFromGCArticles;