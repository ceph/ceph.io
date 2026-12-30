// Keep supported Lunr queries working, and treat invalid syntax as ordinary text.
export function searchBlog(index, query) {
  try {
    return index.search(query);
  } catch (error) {
    if (error.name !== 'QueryParseError') throw error;

    const terms = query.match(/[\p{L}\p{N}]+/gu) || [];
    return index.query(builder => {
      terms.forEach(term => builder.term(term));
    });
  }
}
