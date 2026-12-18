const buildFileName = require("../utils/buildFileName");
const { buildFrontMatter, oneLine } = require("../utils/buildFrontMatter");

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
      const fields = [
        ["layout", "blog"],
        ["title", oneLine(replacedTitle), "QUOTE_SINGLE"],
        ["description", oneLine(post.markdown.excerpt.rendered).trimStart(), "BLOCK_FOLDED"],
        ["author", oneLine(post.meta.gc_author_name), "QUOTE_SINGLE"],
        ["date", oneLine(post.date), "QUOTE_SINGLE"],
      ];
      const featuredMedia = post._embedded["wp:featuredmedia"]?.[0];
      const imageUrl =
        featuredMedia?.media_details?.sizes?.full?.source_url ??
        featuredMedia?.source_url;
      if (imageUrl) {
        fields.push(
          ["image", oneLine(imageUrl)],
          ["image-alt", featuredMedia.alt_text ? oneLine(featuredMedia.alt_text) : null],
          ["thumb", oneLine(imageUrl)],
        );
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
      fields.push(
        ["tags", categoryNames.map(oneLine), "JSON"],
        ["translationKey", oneLine(post.slug)],
      );

      // Convert any body image URLS to Cloudfront

      const out = buildFrontMatter(fields) + post.content.rendered + "\n";

      let slug = buildFileName(replacedTitle);

      files.push({ body: out, fileName: slug + ".md" });
    }
    page++;
  }
  return files;
};

module.exports = getBlogPostsFromGCArticles;
