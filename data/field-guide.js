// Each entry links a term to the lab where a learner can investigate it.
window.FIELD_GUIDE = [
  {
    term: 'Training example',
    lab: 1,
    meaning:
      "One case a model can learn from. For a dot classifier, the dot's position is the input and its group is the label.",
    tryIt:
      "Add a labeled dot near the other group's dots. Train again and see which nearby positions change groups.",
  },
  {
    term: 'Label',
    lab: 1,
    meaning:
      'The answer attached to an example, such as the group a dot belongs to. A person can give an example the wrong label.',
    tryIt:
      'Give two nearby dots different labels and train. See how the classifier handles the disagreement.',
  },
  {
    term: 'Decision boundary',
    lab: 1,
    meaning:
      'The place where a classifier switches its prediction from one group to another. A boundary can bend or split into pieces.',
    tryIt:
      'Find two close positions on opposite sides of the boundary. Predict which group each position will get.',
  },
  {
    term: 'Test set',
    lab: 1,
    meaning:
      'Examples kept out of training so you can check how well the model handles fresh cases. Their labels let you score its predictions.',
    tryIt:
      'Train the classifier, then check the test dots. Count one it got right and look for one it missed.',
  },
  {
    term: 'Underfitting',
    lab: 1,
    meaning:
      'A model misses a real pattern, even in the examples it learned from. Its rule may be too simple for the job.',
    tryIt:
      'Try a simple boundary on a pattern that bends. Look for whole groups of training dots on the wrong side.',
  },
  {
    term: 'Overfitting',
    lab: 1,
    meaning:
      'A model learns quirks in its training examples so closely that its rule works less well on fresh cases.',
    tryIt:
      'Place one oddly labeled dot in a cluster. Compare a flexible boundary with a smoother one on fresh dots.',
  },
  {
    term: 'Weight',
    lab: 2,
    meaning:
      "A number that multiplies a signal on its way to the next neuron. A negative weight reverses the signal's sign.",
    tryIt:
      "Change one connection's weight and send the same input through again. Watch the receiving neuron.",
  },
  {
    term: 'Bias',
    lab: 2,
    meaning:
      'A number a neuron adds to its weighted inputs before applying its activation function. It can shift when the neuron responds.',
    tryIt: "Keep the input and weights fixed. Increase a neuron's bias and compare its output.",
  },
  {
    term: 'Activation function',
    lab: 2,
    meaning:
      "A rule that turns a neuron's weighted sum into its output. A curved or bent rule lets layers learn patterns that straight lines cannot capture.",
    tryIt:
      'Follow one neuron through a forward pass. Compare its sum with the value it sends to the next layer.',
  },
  {
    term: 'Forward pass',
    lab: 2,
    meaning:
      'One trip from input to prediction. Each layer calculates values and passes them to the next layer.',
    tryIt: 'Step through a prediction and follow one input until it reaches the output.',
  },
  {
    term: 'Loss',
    lab: 2,
    meaning:
      "A number that measures how costly the model's prediction errors are under a chosen scoring rule. Training tries to make this number smaller.",
    tryIt: 'Write down the starting loss. Train for several updates and compare the new value.',
  },
  {
    term: 'Backpropagation',
    lab: 2,
    meaning:
      'A calculation that works backward through the network to find how each weight and bias affects the loss. Training uses those results to adjust the numbers.',
    tryIt:
      'Step through training. Follow the prediction forward, then watch the error information travel back.',
  },
  {
    term: 'Learning rate',
    lab: 2,
    meaning:
      'The setting that scales the size of each training update. A very large step can jump past a good set of weights.',
    tryIt:
      'Compare two runs from the same starting weights. Change only the learning rate and watch the loss.',
  },
  {
    term: 'Token',
    lab: 3,
    meaning:
      'One piece of text from a tokenizer. Depending on its rules, a token might be a word, part of a word, punctuation, or even a space.',
    tryIt:
      'Enter the same sentence twice, once with punctuation and once without. Compare its pieces.',
  },
  {
    term: 'Tokenizer',
    lab: 3,
    meaning:
      'The set of rules that splits text into tokens and can map each one to an ID. Different tokenizers can split the same text differently.',
    tryIt: 'Try a long word, a contraction, and a number. Find out how this lab splits each one.',
  },
  {
    term: 'Embedding',
    lab: 3,
    meaning:
      'A list of numbers that gives an item a position in a space. In a trained model, patterns in data help determine those positions. A teaching map can use hand-picked positions.',
    tryIt:
      'Pick a word in the map and inspect its neighbors. Check how the lab chose the positions.',
  },
  {
    term: 'Cosine similarity',
    lab: 3,
    meaning:
      'A score comparing the directions of two nonzero vectors drawn from the same starting point. It equals 1 for matching directions and 0 for a right angle.',
    tryIt:
      'Search for a word and inspect the similarity scores. Find two word vectors that point in similar directions.',
  },
  {
    term: 'Attention',
    lab: 4,
    meaning:
      'A calculation that gives different amounts of weight to information from different tokens. It lets the representation of one token depend on the tokens around it.',
    tryIt:
      'Select a token in the attention view. Follow its strongest link and compare that link with a weaker one.',
  },
  {
    term: 'Context window',
    lab: 4,
    meaning:
      'The maximum number of tokens a model can use together in one run. An earlier clue outside the window cannot directly affect the next prediction.',
    tryIt:
      'Shrink the window until an early word falls out. Inspect which tokens are still available.',
  },
  {
    term: 'Next-token prediction',
    lab: 4,
    meaning:
      'Estimating which token could come next from the available context. Repeating this step builds a longer sequence.',
    tryIt:
      'Generate one token at a time. After each step, look at the context used for the next prediction.',
  },
  {
    term: 'Probability distribution',
    lab: 4,
    meaning:
      'The chances assigned to all possible choices. Together those chances add up to 100 percent, apart from display rounding.',
    tryIt:
      'Inspect the next-token bars. Compare the chance of the leading token with the chances of the other choices.',
  },
  {
    term: 'Temperature',
    lab: 4,
    meaning:
      'A sampling setting that changes how sharply the model favors likely tokens. Lower temperatures favor the leaders more strongly.',
    tryIt:
      'Keep the same prompt and turn the temperature up and down. Watch the gap between the tallest probability bars.',
  },
  {
    term: 'Top-k',
    lab: 4,
    meaning:
      'A filter that keeps only the k most likely token choices before sampling. With k set to 1, only a highest-ranked choice remains.',
    tryIt: 'Set k to 1, inspect the choices, then raise it to 3 and compare.',
  },
  {
    term: 'Top-p',
    lab: 4,
    meaning:
      'A filter that keeps the smallest group of leading tokens whose chances add up to at least p. The number of choices can change at each step.',
    tryIt:
      'Try p equal to 0.5 and then 0.9 with the same prompt. Count the choices that survive each cutoff.',
  },
  {
    term: 'Hallucination',
    lab: 5,
    meaning:
      'A generated claim that sounds plausible but is false or unsupported by the available evidence.',
    tryIt:
      'Run a question with a key fact missing. Check each part of the answer against the evidence.',
  },
  {
    term: 'Uncertainty',
    lab: 5,
    meaning:
      'How unsure a system is about a result. A confident tone in an answer tells you very little about whether the claim is true.',
    tryIt:
      'Compare a confident answer with the source. Find the exact words that support it, or identify the missing fact.',
  },
  {
    term: 'Misleading context',
    lab: 5,
    meaning:
      'Information supplied to a model that points it toward a wrong answer. A passage can be relevant to the question and still contain an error.',
    tryIt:
      'Try the same question with an accurate clue and a misleading one. Trace the change in the answer back to the clue.',
  },
  {
    term: 'Abstention',
    lab: 5,
    meaning:
      'A system says it lacks enough evidence to answer. This can be the correct outcome when a needed fact is missing.',
    tryIt:
      'Remove a needed clue and compare guessing with admitting uncertainty. Decide which response you could safely use.',
  },
  {
    term: 'Retrieval',
    lab: 6,
    meaning:
      'Searching a collection for material that may help answer a question. A high-scoring result still needs a check for relevance.',
    tryIt:
      'Search your documents and open the first two matches. Which passage actually contains the answer?',
  },
  {
    term: 'Chunk',
    lab: 6,
    meaning:
      'A piece of a document that can be indexed and retrieved separately. Its size affects how much surrounding information comes along.',
    tryIt:
      'Index the same document at two chunk sizes. Check whether the key fact and its explanation stay together.',
  },
  {
    term: 'Ranking',
    lab: 6,
    meaning:
      'Ordering search results by a score. The order depends on what the search method measures, such as words shared with the question.',
    tryIt: 'Change a word in your question, search again, and check whether the top result moves.',
  },
  {
    term: 'Grounding',
    lab: 6,
    meaning:
      'Basing an answer on specific evidence available to the system. You can check a grounded claim by finding the passage that supports it.',
    tryIt:
      'Inspect the retrieved context and the generated response. Match each factual claim to a sentence in that context.',
  },
  {
    term: 'Citation',
    lab: 6,
    meaning:
      'A pointer from a claim to its source. Following it lets you judge whether the source really supports what was said.',
    tryIt:
      'Find a citation in the response and read the matching chunk. Point to the words that support the answer.',
  },
  {
    term: 'Tool',
    lab: 7,
    meaning:
      'An operation an agent can request, such as searching notes or doing a calculation. The tool returns a result that the agent can inspect.',
    tryIt:
      'Connect a tool to an agent and run one step. Find the request and the result in the trace.',
  },
  {
    term: 'Memory',
    lab: 7,
    meaning:
      'Information an agent stores for later steps. What it can remember depends on what gets written and what it can read back.',
    tryIt: 'Follow one value into memory. Check the next step that can use it.',
  },
  {
    term: 'Permission',
    lab: 7,
    meaning:
      'A rule that allows or blocks an action, such as using a tool. A request can be well formed and still be denied.',
    tryIt:
      'Run a tool with its permission turned off. Inspect the failure, grant permission, and replay.',
  },
  {
    term: 'Observation',
    lab: 7,
    meaning:
      'Information returned to an agent after a step. A search result and a permission error can both be observations.',
    tryIt: 'Step past a tool call and read its observation. Predict what the agent should do next.',
  },
  {
    term: 'Execution trace',
    lab: 7,
    meaning:
      'An ordered record of the steps a system actually took, including tool requests, results, and errors.',
    tryIt:
      'Run an agent with a broken connection or missing permission. Find the first step where the trace stops matching your prediction.',
  },
  {
    term: 'Delegation',
    lab: 8,
    meaning:
      'Giving part of a task to another agent. A useful assignment tells the receiver what to do and what result to return.',
    tryIt:
      'Assign research and checking to different teammates. Follow one assignment until a result returns.',
  },
  {
    term: 'Handoff',
    lab: 8,
    meaning:
      'The moment one agent passes work and the information needed to continue to another agent.',
    tryIt:
      'Inspect a message between two agents. Can the receiver do its job using what the sender passed along?',
  },
  {
    term: 'Role',
    lab: 8,
    meaning:
      "The responsibility given to a team member, such as finding evidence or checking an answer. A role helps define that member's next action.",
    tryIt:
      'Remove a specialist from a team. Watch the trace and find the first task that loses its owner.',
  },
  {
    term: 'Communication channel',
    lab: 8,
    meaning:
      'A route that lets one agent send information to another. Even good individual work can be lost when the route breaks.',
    tryIt:
      'Change how the team communicates, replay a task, and look for the first message that reaches a different place.',
  },
  {
    term: 'Pipeline',
    lab: 9,
    meaning:
      'A series of connected steps. The output of one step becomes input for the next, so an early mistake can change the final answer.',
    tryIt:
      'Follow one question through your final system, from the first input to the evidence in its answer.',
  },
  {
    term: 'Evaluation',
    lab: 9,
    meaning:
      "Checking a system's behavior against clear expectations. Good checks include ordinary questions and cases where a safe answer is to admit uncertainty.",
    tryIt:
      'Try one question your sources answer and one they leave open. Decide what a successful response should look like in each case.',
  },
];
