// Keep supported Lunr queries working, and treat invalid syntax as ordinary text.
export function searchBlog(index, query) {
  try {
    return index.search(query);
  } catch (error) {
    if (error.name !== 'QueryParseError') throw error;

    // Lunr indexes words in lowercase, and builder.term() skips the
    // lowercasing that its query parser does, so do it here.
    const terms = (query.match(/[\p{L}\p{N}]+/gu) || []).map(term =>
      term.toLowerCase()
    );
    return index.query(builder => {
      terms.forEach(term => builder.term(term));
    });
  }
}
