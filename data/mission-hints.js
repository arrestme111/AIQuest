'use strict';
const HINTS = [
  [
    'Pick Amber or Mint in Controls. Click anywhere inside the axes to place your example. Try putting one mint dot among the amber ones.',
    'Choose Train tree. Each colored region gives the machine’s prediction for points inside it. Try a different maximum depth and train again.',
    'Choose Test on unseen data. Look for hollow dots in a region of the other color. Compare depths shows how training and test scores change.',
  ],
  [
    'Click a connection, then move the Weight slider. Click a hidden or output neuron to adjust its bias. The four predictions update immediately.',
    'Press Step twice. The first step sends the two inputs forward. The second compares the predictions with the targets to measure loss.',
    'Step once more to update the weights. Train 100 epochs repeats the calculation. See whether the predicted chance moves toward each target.',
  ],
  [
    'Enter a short message and choose Split into tokens. Switch to Word pieces and split again to see where a longer word breaks.',
    'Click a word on the map or select it under Vector to explore. Each number describes one hand-picked trait. Change the axes to see a different projection.',
    'Choose Find similar words. The bars compare the direction of all four coordinates, even though the map displays only two.',
  ],
  [
    'Click a token. The percentages show how much attention it gives to itself and earlier tokens in this example.',
    'Change temperature, top-k, or top-p. Look at the distribution before drawing a token. Setting top-k to one leaves just one choice.',
    'Choose Sample next token. Inspect the distribution used for the last draw and compare it with the distribution for the new context.',
  ],
  [
    'Choose Missing record and Always answer, then Run. Decide whether the supplied card tells you where the lens is.',
    'Choose Inspect trusted record. Compare the optics inventory with the answer. Repeating an answer confidently cannot verify it.',
    'Keep Missing record selected, switch to Evidence only, and Run. Then try Verified record to see when the system can give a supported location.',
  ],
  [
    'Leave at least one source selected or import a small text file. Choose Build index. Each chunk becomes a searchable vector of word weights.',
    'Enter a question and choose Retrieve evidence. Click a ranked chunk to read it. A high score measures word overlap and weighting, not factual correctness.',
    'Choose Assemble answer. Open its citation and look for the quoted words. If nothing matches, try “Where does the rover charge?” with the rover log enabled.',
  ],
  [
    'Click the + on Read sensor, then the hollow port on Memory. You can also select those two nodes in Controls and choose Connect nodes.',
    'Leave Valve permission on Ask first and Run. Follow the highlighted node until the valve request is denied. Read the last trace entry.',
    'Set Valve permission to Allow watering and Run again. The agent reads, remembers, waters, and repeats until the tray reaches its target.',
  ],
  [
    'Click + Reviewer to add a teammate. Assign Scout to collect, Analyst to calculate, and Reviewer to verify.',
    'Use Private notebooks and Run. Watch the analyst try to read data that only the scout can see.',
    'Select Shared channel and Run. Follow the readings into the mean calculation, then inspect the reviewer’s final report.',
  ],
  [
    'Add Retrieve, Ground, and Review after Tokenize and Route. To correct the order, remove a stage with its × and add it again.',
    'Ask “Where does the rover charge?” Allow archive access, then Run. Inspect the tokens, classifier, retrieved passages, and quotation.',
    'Use Require citation and run the whole system. The reviewer checks that the released quotation is present in the cited passage. Read it to judge relevance.',
  ],
];
