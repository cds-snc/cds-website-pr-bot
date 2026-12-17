const buildFileName = require("../utils/buildFileName");
const { singleQuote, plainOrQuoted, foldLines } = require("../utils/yamlScalar");

var getJobPostsFromGCArticles = async function (lang) {
    let url = lang == "en" ? process.env.GC_ARTICLES_ENDPOINT_EN + "job?markdown=true&_embed" : process.env.GC_ARTICLES_ENDPOINT_FR + "job?markdown=true&_embed"
    return await fetch(url)
    .then(response => response.json())
    .then(
        data => {
            let files = [];
            for (p in data) {
                let post = data[p]
                let out = "";
                out += "---\n";
                out += "layout: job-posting\n";
                out += "type: section\n";
                out += "title: " + singleQuote(post.title.rendered) + "\n";
                out += "description: >-\n";
                out += "  " + foldLines(post.excerpt.rendered) + "\n";
                out += "archived: " + plainOrQuoted(post.meta.gc_job_archived) + "\n";
                out += "translationKey: " + plainOrQuoted(post.slug) + "\n";
                out += "leverId: " + plainOrQuoted(post.meta.gc_lever_id) + "\n";
                out += "---\n\n";
                out += post.content.rendered + "\n";
        
                let slug = buildFileName(post.title.rendered + `- ${post.meta.gc_lever_id}`);
                
                files.push({body: out, fileName: slug + ".md"})
              }
              
              return files;
        }
    )
}

module.exports = getJobPostsFromGCArticles;