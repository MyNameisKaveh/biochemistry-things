export default {
  id: "help",
  commands: {
    // A link such as t.me/bot?start=protein_P19367 opens that record directly.
    start: async (args, services) => {
      const [, feature, data] = /^([a-z]+)_([A-Za-z0-9.-]+)$/.exec(args) ?? [];
      return (feature && (await services.open(feature, data))) || welcome();
    },
  },
};

function welcome() {
  return {
      title: "Biochemistry Things",
      text: "Write the name of a human gene or protein, a molecule or a disease.",
  };
}
