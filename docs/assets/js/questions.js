/* Two new applications per topic, separate from the lesson checks and exam papers.
   The keyed choice comes first here. Practice shuffles choices per attempt. */
window.APPLICATIONS = [
  [
    ['A club has 6 people. How many different pairs can present together?', '15', '30', '12', '36',
      'There are 6 × 5 ways to pick in order. Each pair appears twice, so divide 30 by 2.'],
    ['You roll a fair die twice, independently. What is the chance of at least one six?', '11/36', '1/36', '1/3', '5/6',
      'The chance of missing both times is (5/6)² = 25/36. Subtract that from 1 to count every outcome with a six exactly once.']
  ], [
    ['Of 100 students, 40 take Python, 30 take R and 12 take both. Among Python students, what share take R?', '30%', '12%', '40%', '70%',
      'Conditioning on Python narrows the group to 40 people. Of those, 12 also take R. The answer is 12/40.'],
    ['Of 1,000 emails, 20 are spam. A filter flags 18 spam emails and 42 ordinary ones. What fraction of flagged mail is spam?', '30%', '90%', '2%', '70%',
      'Among all 60 flagged emails, 18 are spam. The 90% figure answers a different question, how often the filter catches spam.']
  ], [
    ['A discrete random variable has F(3) = 0.72 and F(2) = 0.50. It only takes integer values. What is P(X = 3)?', '0.22', '0.28', '0.50', '0.72',
      'F(3) counts all outcomes up to and including 3. Removing the mass up to 2 leaves 0.72 − 0.50 = 0.22.'],
    ['A sensor fails independently with probability 0.1 on each of 20 runs. What is the variance of the number of failures?', '1.8', '2', '0.1', '4',
      'For a binomial count, variance is np(1 − p) = 20 × 0.1 × 0.9. The expected count is 2.']
  ], [
    ['A fair coin has landed heads 8 times in a row. Under independent flips, what is the chance of heads next?', '50%', 'Less than 50%', 'More than 50%', '1/256',
      'Each new flip still has probability 1/2. The long-run fraction settles near 1/2 without any need for a balancing tail.'],
    ['A variable has a finite, positive standard deviation. What upper bound does Chebyshev give for being at least 3 standard deviations from the mean?', '1/9', '1/3', '1/6', '1/27',
      'Chebyshev gives an upper bound of 1/k² for a distance of at least k standard deviations. Set k = 3.']
  ], [
    ['Independent waiting times have mean 12 minutes and SD 6 minutes. What is the standard error of the average of 36 waits?', '1 minute', '6 minutes', '2 minutes', '1/6 minute',
      'For independent draws from the same distribution, the standard error is σ/√n = 6/√36 = 1 minute.'],
    ['In 2,000 independent simulations a queue exceeds 10 minutes 380 times. What is the Monte Carlo estimate of that event’s probability?', '19%', '38%', '81%', '1.9%',
      'Average the indicator of a long wait. The fraction of simulated waits over 10 minutes is 380/2,000 = 0.19.']
  ], [
    ['An assay reading has mean 10 and SD 3. It is recalibrated as Y = 20 − 2X. What is the SD of Y?', '6', '−6', '14', '3',
      'Shifting all readings by a constant leaves the spread unchanged. Multiplication scales the SD by the absolute value of the factor, so |−2| × 3 = 6.'],
    ['A score of 86 comes from a class with mean 80 and SD 4. Which score has the same z-score in a class with mean 60 and SD 10?', '75', '66', '70', '90',
      'The first score is (86 − 80)/4 = 1.5 standard deviations above the mean. On the second scale that is 60 + 1.5 × 10 = 75.']
  ], [
    ['A two-sided 95% confidence interval for a difference is [−1, 4]. What does the matching 5% two-sided test of zero conclude?', 'Fail to reject zero', 'Reject zero', 'The difference must be zero', 'The p-value is exactly 0.05',
      'Zero lies inside the interval, so this test cannot rule it out. The data are compatible with several other values too.'],
    ['With the data and method fixed, how does a two-sided z-interval for a mean change when confidence increases from 90% to 99%?', 'It widens', 'It narrows', 'Its midpoint increases', 'It stays the same',
      'The critical z-value rises from about 1.645 to 2.576. Multiplying the same standard error by a larger critical value increases the margin.']
  ], [
    ['A symmetric null distribution gives an upper-tail probability of 0.018 for a positive observed t. What is the two-sided p-value?', '0.036', '0.009', '0.018', '0.982',
      'The lower tail beyond the negative of the observed statistic has equal mass. Add the two tail probabilities.'],
    ['A Poisson model has E[X] = λ. Counts on four days are 1, 2, 3 and 6. What does the first method-of-moments equation give for λ?', '3', '12', '2.5', '4',
      'Match the theoretical mean λ to the sample mean. The counts sum to 12 across four days, so λ̂ = 3.']
  ], [
    ['You resample 80 observed households with replacement to estimate the standard error of their mean income. What should you calculate across many resamples?', 'SD of the resample means', 'Mean of the resample SDs', 'SD of the original incomes', 'Number of distinct households',
      'Compute one mean per bootstrap sample. The spread of those estimates approximates the sampling variation of the mean.'],
    ['A Bernoulli model produces 9 successes in 12 independent trials. Which p maximises the likelihood?', '0.75', '0.25', '0.5', '0.9',
      'The likelihood is proportional to p⁹(1 − p)³. Its maximum occurs at the observed success fraction, 9/12.']
  ], [
    ['In a regular one-parameter model, 25 independent observations each provide 4 units of Fisher information. What is the large-sample MLE standard error?', '0.10', '0.01', '0.25', '0.50',
      'Total information is 25 × 4 = 100. Approximate variance is its reciprocal, 0.01. Take the square root to get the standard error.'],
    ['Two independent batches provide 30 and 70 units of Fisher information about the same scalar parameter. How much information do they provide together?', '100', '50', '40', '2,100',
      'For independent batches the log-likelihoods add. Their expected negative second derivatives add as well.']
  ], [
    ['A coin bias has prior Beta(1, 1). After three heads and one tail, what is the posterior probability of heads on the next flip?', '4/6', '3/4', '4/5', '1/2',
      'The posterior is Beta(4, 2). The predictive probability is the posterior mean, 4/(4 + 2).'],
    ['The prior odds for model A over B are 2 to 1. The observed data have a Bayes factor of 3 in favour of A. What are the posterior odds?', '6 to 1', '5 to 1', '2 to 3', '3 to 2',
      'Posterior odds equal prior odds times the Bayes factor. Here 2 × 3 gives odds of 6 to 1.']
  ], [
    ['A regression predicts 28 when the observation is 24. What does this point contribute to the residual sum of squares?', '16', '−4', '4', '−16',
      'The residual is 24 − 28 = −4. Squaring it gives a contribution of 16 to RSS.'],
    ['A model predicts mass from length with a slope of 3 grams per centimetre. Refit the same least-squares model using millimetres. What is the new slope?', '0.3 g/mm', '30 g/mm', '3 g/mm', '0.03 g/mm',
      'Each millimetre is a tenth of a centimetre, so the predicted change is 3/10 grams. Fitted masses stay the same.']
  ], [
    ['An ordinary least-squares model with an intercept has RSS = 30 and total sum of squares = 120. What is R²?', '0.75', '0.25', '0.90', '4',
      'R² = 1 − RSS/TSS = 1 − 30/120 = 0.75. This is the share of sample variation explained by the fitted model.'],
    ['A residual plot shows a clear U shape around zero as fitted values increase. What should you investigate first?', 'A missing nonlinear term', 'More decimal places', 'A smaller test split', 'Changing the units of y',
      'Systematic curvature suggests the mean function misses structure. Try a curved term and check residuals and held-out error again.']
  ], [
    ['Which feature of y = β₀ + β₁x + β₂x² makes it a linear regression model?', 'It is linear in the coefficients', 'Its graph is always straight', 'It has only one input', 'Its errors must be zero',
      'The columns 1, x and x² are fixed once x is known. Each coefficient multiplies a fixed column and enters to the first power.'],
    ['With 150 observations split evenly into five folds, how many observations train the model in each cross-validation fit?', '120', '30', '75', '150',
      'Each validation fold holds 150/5 = 30 observations. The other four folds supply 120 training observations.']
  ], [
    ['Adding one parameter raises the maximised log-likelihood by 2 on the same data. How does AIC change?', 'It falls by 2', 'It rises by 2', 'It stays level', 'It falls by 4',
      'AIC = 2k − 2ℓ. The extra parameter costs 2, and the log-likelihood gain saves 4. The net change is −2, so AIC favours the larger model.'],
    ['Three models of increasing complexity have CV errors 5.6, 5.2 and 5.0. The standard error at the minimum is 0.3. Which model does the one-standard-error rule select?', 'The middle model', 'The simplest model', 'The most complex model', 'All three models',
      'The threshold is 5.0 + 0.3 = 5.3. The middle model is the simplest candidate with error at most 5.3.']
  ], [
    ['For slopes (−3, 4), what is the lasso penalty before multiplying by λ?', '7', '25', '5', '1',
      'Lasso adds absolute values, |−3| + |4| = 7. Ridge adds squared values, 9 + 16 = 25.'],
    ['Why standardise predictors before using the same ridge penalty on each slope?', 'Units affect coefficient sizes and hence penalties', 'It makes predictors independent', 'It guarantees zero test error', 'It removes every outlier',
      'Changing units can change a coefficient without changing predictions. Scaling predictors to comparable spreads makes the common penalty more meaningful.']
  ], [
    ['A lasso model needs its penalty chosen. Which approach keeps the final test score independent of this choice?', 'Tune on training folds and use the test set once', 'Tune on the test set', 'Minimise training error alone', 'Select the best of repeated test scores',
      'Choose λ by validation inside the training data, refit, then evaluate once on the untouched test set. Reusing test scores for selection can make them optimistic.'],
    ['A zero-centred Gaussian prior on slopes corresponds to which penalty in a Gaussian linear model?', 'Squared L2 penalty', 'L1 penalty', 'Number of nonzero slopes', 'No penalty',
      'The negative log-density of a zero-centred Gaussian is a constant plus a multiple of the squared slope. Summing over independent slopes gives ridge.']
  ], [
    ['A logistic model gives odds of 3 to 1 for success. What probability does that imply?', '0.75', '0.25', '0.33', '0.90',
      'Odds are p/(1 − p). Solving p/(1 − p) = 3 gives p = 3/(1 + 3).'],
    ['A logistic slope is ln(2). Holding the other predictors fixed, how do the odds change when x increases by 2?', 'Multiply by 4', 'Multiply by 2', 'Increase by 2 percentage points', 'Stay unchanged',
      'The log-odds increase by 2 ln(2). Exponentiating gives an odds ratio of 2² = 4.']
  ], [
    ['A classifier flags 50 signals. Of these, 35 are real planets. There are 70 real planets in all. What is precision?', '70%', '50%', '35%', '85%',
      'Precision is true positives divided by all flagged cases, 35/50. Recall uses all real planets as the denominator and equals 35/70.'],
    ['A dataset contains 950 negatives and 50 positives. A rule predicts negative for every row. What are its accuracy and sensitivity?', '95% and 0%', '95% and 95%', '5% and 100%', '100% and 0%',
      'The rule gets 950 of 1,000 rows right but misses all 50 positives. Accuracy alone can hide failure on a rare class.']
  ], [
    ['A fully connected layer takes 3 inputs and has 4 neurons, each with its own bias. How many trainable parameters are there?', '16', '12', '7', '24',
      'Each neuron has 3 weights and 1 bias. With 4 neurons that makes 4 × (3 + 1) = 16 parameters.'],
    ['A hidden neuron has inputs (2, 1), weights (−1, 3), bias −2 and a ReLU activation. What is its output?', '0', '−1', '1', '3',
      'The weighted sum plus bias is −2 + 3 − 2 = −1. ReLU returns the larger of 0 and that value, so the output is 0.']
  ]
];
