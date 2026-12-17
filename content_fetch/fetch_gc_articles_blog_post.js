const buildFileName = require("../utils/buildFileName");
const { singleQuote, plainOrQuoted, foldLines } = require("../utils/yamlScalar");

var getBlogPostsFromGCArticles = async function (lang) {
  let page = 1;
  const perPage = 100;
  let baseUrl =
    lang == "en"
      ? process.env.GC_ARTICLES_ENDPOINT_EN
      : process.env.GC_ARTICLES_ENDPOINT_FR;


  let files = [];
  
  while (true) {
    const url = `${baseUrl}posts?markdown=true&_embed&per_page=${perPage}&page=${page}`;
    const response = await fetch(url);

    if (response.status === 400) {
      console.log("Reached the end of the pages");
      break;
    }

    if (!response.ok) {
      console.error("Error fetching data:", response.statusText);
      break;
    }

    const data = await response.json();

    if (data.length === 0) {
      console.log("No more data available");
      break;
    }
    for (const post of data) {
      let replacedTitle = post.title.rendered.replace(/&#8217;/g, "’");
      let category = post._embedded["wp:term"];
      let categoryNames = [];
      let out = "";
      out += "---\n";
      out += "layout: blog\n";
      out += "title: " + singleQuote(replacedTitle) + "\n";
      out += "description: >-\n";
      out += "  " + foldLines(post.markdown.excerpt.rendered) + "\n";
      out += "author: " + singleQuote(post.meta.gc_author_name) + "\n";
      out += "date: " + singleQuote(post.date) + "\n";
      if (post._embedded["wp:featuredmedia"]) {
        const media = post._embedded["wp:featuredmedia"][0];
        const imageUrl = plainOrQuoted(media.media_details.sizes.full.source_url);
        out += `image: ${imageUrl}\n`;
        out += `image-alt: ${plainOrQuoted(media.alt_text)}\n`;
        out += `thumb: ${imageUrl}\n`;
      }
      if (category) {
        category.forEach((group) => {
          group.forEach((term) => {
            categoryNames.push(term.name);
          });
        });
      } else {
        categoryNames = [""];
      }
      out += "tags: " + JSON.stringify(categoryNames) + "\n";
      out += "translationKey: " + plainOrQuoted(post.slug) + "\n";
      out += "---\n";

      // Convert any body image URLS to Cloudfront

      out += post.content.rendered + "\n";

      let slug = buildFileName(replacedTitle);

      files.push({ body: out, fileName: slug + ".md" });
    }
    page++;
  }
  return files;
};

module.exports = getBlogPostsFromGCArticles;
