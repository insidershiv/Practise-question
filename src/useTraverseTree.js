const useTraverseTree = () => {
  const insertNode = (tree, isFolder, title, folderId) => {
    if (folderId === tree.id && tree.isFolder) {
      tree.sub.unshift({
        id: new Date().getTime(),
        title: title,
        isFolder: isFolder,
        sub: [],
      });
      return tree;
    }
  };
  return { insertNode };
};
export default useTraverseTree;
