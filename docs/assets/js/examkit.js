/* Exams > Reading plots and tables.
   Every plot or table type that can carry an exam question, with how to read it, the reasoning to write,
   and statements to judge. Figures are drawn by analysis/exam_figures.py; all numbers are my own examples.
   Plot: id, fig, title, topics, read, reason, asks [{ q, a, why }].  Table: same, with head/rows (or html) and note. */
(function () {
  const R = String.raw;
  const P = [], T = [];

  P.push({ id: "tree", wide: true, fig: "probability-tree", title: "Probability tree", topics: [2],
    read: R`First branches carry the prior of each cause. Second branches carry \(P(\text{outcome}\mid\text{cause})\). The number at the end of a path is the product along it: a joint probability.`,
    reason: R`\(P(\text{outcome})\) is the sum of every path that ends in it. \(P(\text{cause}\mid\text{outcome})\) is that one path divided by the sum. Here \(P(\text{defective})=0.030+0.014=0.044\) and \(P(\text{machine 1}\mid\text{defective})=0.030/0.044=0.68\).`,
    asks: [
      { q: R`\(P(\text{machine 1}\mid\text{defective})=P(\text{defective}\mid\text{machine 1})\).`, a: false, why: R`The two are equal only when \(P(\text{machine 1})=P(\text{defective})\). Here \(0.030/0.044=0.68\) while \(P(\text{defective}\mid\text{machine 1})=0.10\).` },
      { q: R`The branches leaving any one node add to 1.`, a: true, why: R`They are the conditional probabilities of a complete set of outcomes given that node: \(0.10+0.90=1\), \(0.02+0.98=1\).` }
    ] });

  P.push({ id: "pmfcdf", wide: true, fig: "pmf-cdf", title: "PMF spikes and CDF steps", topics: [3],
    read: R`PMF: the height of a spike is \(P(X=x)\), and the heights add to 1. CDF: the height is \(P(X\le x)\); the size of the jump at \(x\) is \(P(X=x)\); a flat stretch carries no probability. Filled dot = value taken at that point.`,
    reason: R`\(P(a&lt; X\le b)=F(b)-F(a)\). Including the left endpoint adds the jump there: \(P(a\le X\le b)=F(b)-F(a)+P(X=a)\).`,
    asks: [
      { q: R`\(F(2)-F(1)=P(1\le X\le 2)\).`, a: false, why: R`\(F(2)-F(1)=0.9-0.5=0.4=P(X=2)\) only. \(P(1\le X\le2)=0.3+0.4=0.7\): the jump at 1 has to be added.` },
      { q: R`A CDF can decrease over some interval.`, a: false, why: R`\(F(b)-F(a)=P(a&lt; X\le b)\ge0\), so a CDF never goes down.` }
    ] });

  P.push({ id: "normal", fig: "normal-area", title: "Normal curve with a shaded area", topics: [6],
    read: R`The shaded area is the probability. Convert each marked value to \(z=(x-\mu)/\sigma\) before using the table.`,
    reason: R`Left of \(b\): \(\Phi(b)\). Right of \(b\): \(1-\Phi(b)\). Between: \(\Phi(b)-\Phi(a)\). Both tails beyond \(\pm k\): \(2\,(1-\Phi(k))\).`,
    asks: [
      { q: R`The height of the curve at \(x\) is \(P(X=x)\).`, a: false, why: R`For a continuous variable probability is area, and \(P(X=x)=0\) for every single \(x\). The height is a density.` },
      { q: R`About 95% of the area lies within \(1.96\) standard deviations of the mean.`, a: true, why: R`\(\Phi(1.96)-\Phi(-1.96)=0.975-0.025=0.95\).` }
    ] });

  P.push({ id: "sampling", fig: "sampling-distribution", title: "Population against the sampling distribution of the mean", topics: [4, 5],
    read: R`Every curve has the same centre \(\mu\). The wide dashed curve is one observation (SD \(\sigma\)). The narrower curves are the sample mean \(\bar X\), with SD \(\sigma/\sqrt n\).`,
    reason: R`The ratio of widths gives \(n\): an SD of \(0.5\) against \(\sigma=4\) means \(\sqrt n=8\), so \(n=64\).`,
    asks: [
      { q: R`A larger sample makes the population distribution narrower.`, a: false, why: R`The population does not change. Only the distribution of \(\bar X\) narrows, by the factor \(1/\sqrt n\).` },
      { q: R`Four times as much data halves the width of the sampling distribution.`, a: true, why: R`\(\sigma/\sqrt{4n}=\tfrac12\,\sigma/\sqrt n\).` },
      { q: R`The plot shows that \(\bar X\) is unbiased for \(\mu\).`, a: true, why: R`Each sampling distribution is centred at \(\mu=12\): \(E[\bar X]=\mu\) for every \(n\).` }
    ] });

  P.push({ id: "coverage", fig: "ci-coverage", title: "Stacked confidence intervals", topics: [7],
    read: R`Each bar is the interval from one sample. The dashed line is the true \(\mu\), which is fixed. Count the bars that miss it.`,
    reason: R`The intervals are random; \(\mu\) is not. Over many samples about 5% of 95% intervals miss. Here 1 of 25 misses.`,
    asks: [
      { q: R`One particular computed interval contains \(\mu\) with probability 0.95.`, a: false, why: R`Once computed, an interval either contains \(\mu\) or does not. The 95% describes the long-run share of intervals that cover.` },
      { q: R`A larger sample gives shorter bars.`, a: true, why: R`The half-width is \(1.96\,\sigma/\sqrt n\), which shrinks as \(n\) grows.` },
      { q: R`99% intervals from the same samples would be longer.`, a: true, why: R`The multiplier rises from 1.96 to 2.576, so each interval widens.` }
    ] });

  P.push({ id: "rejection", fig: "rejection-region", title: "Null density, rejection region and p-value", topics: [7, 8],
    read: R`The curve is the distribution of the statistic <em>if \(H_0\) is true</em>. The lightly shaded tail beyond the critical value has area \(\alpha\). The area beyond the observed statistic is the \(p\)-value.`,
    reason: R`Observed statistic inside the rejection region \(\iff p\le\alpha\iff\) reject. Here \(z=2.5>1.645\) and \(p=1-\Phi(2.5)=0.006<0.05\).`,
    asks: [
      { q: R`For the same data, the two-sided \(p\)-value is double the one-sided one.`, a: true, why: R`By symmetry both tails beyond \(\pm|z|\) are counted: \(2\,(0.006)=0.012\).` },
      { q: R`The \(p\)-value is the probability that \(H_0\) is true.`, a: false, why: R`It is \(P(\text{a statistic at least this extreme}\mid H_0)\): a statement about data, computed assuming \(H_0\).` },
      { q: R`A statistic of 1.80 would be significant one-sided at 5% but not two-sided.`, a: true, why: R`\(1.80>1.645\), yet \(1.80<1.96\). Equivalently \(p=0.036\) one-sided and \(0.072\) two-sided.` }
    ] });

  P.push({ id: "errors", fig: "error-types", title: "Two densities: Type I and Type II error", topics: [7],
    read: R`Left curve: the statistic under \(H_0\). Right curve: under \(H_1\). \(\alpha\) is the area of the \(H_0\) curve beyond the cut-off. \(\beta\) is the area of the \(H_1\) curve before it. Power is \(1-\beta\).`,
    reason: R`Moving the cut-off right lowers \(\alpha\) and raises \(\beta\). A larger \(n\) narrows both curves, which raises power at the same \(\alpha\).`,
    asks: [
      { q: R`Lowering \(\alpha\), with everything else fixed, raises power.`, a: false, why: R`The cut-off moves right, more of the \(H_1\) curve falls before it, \(\beta\) rises and power \(1-\beta\) falls.` },
      { q: R`A larger true effect raises power.`, a: true, why: R`The \(H_1\) curve moves further right, so less of it lies before the cut-off.` }
    ] });

  P.push({ id: "loglik", fig: "log-likelihood", title: "Log-likelihood curve", topics: [9, 10],
    read: R`Horizontal axis: the parameter. Vertical axis: \(\ell(\theta)\). The peak, where the slope is zero, is the maximum likelihood estimate.`,
    reason: R`The sharpness of the peak is the information. Sharper means larger \(nI(\theta)\) and a smaller standard error \(\approx1/\sqrt{nI(\theta)}\). More data sharpens the curve without moving the peak much.`,
    asks: [
      { q: R`The MLE is the value where \(\ell(\theta)=0\).`, a: false, why: R`It is where the derivative is zero, \(\ell'(\theta)=0\), with \(\ell''<0\). The height of \(\ell\) there has no special value.` },
      { q: R`A flatter curve means a more precise estimate.`, a: false, why: R`Flat means little curvature, small information and a large standard error.` }
    ] });

  P.push({ id: "bootstrap", fig: "bootstrap-histogram", title: "Bootstrap histogram", topics: [9],
    read: R`Each bar counts resampled estimates \(\hat\theta^{*}\). The centre is near the original estimate. The spread (SD) is the bootstrap standard error, and the middle 95% is the percentile interval.`,
    reason: R`The spread reflects the sample size \(n\), not the number of resamples \(B\). More resamples only draw the same shape more smoothly.`,
    asks: [
      { q: R`Using ten times as many resamples makes the histogram narrower.`, a: false, why: R`Its width estimates \(SE(\hat\theta)\), which depends on \(n\). Larger \(B\) reduces simulation noise only.` },
      { q: R`The SD of the replicates estimates the standard error of the original estimator.`, a: true, why: R`That is the definition of the bootstrap SE. Here \(\sqrt{2/4}\approx0.71\) for a Poisson mean with \(n=4\).` }
    ] });

  P.push({ id: "posterior", fig: "prior-posterior", title: "Prior, likelihood and posterior curves", topics: [11],
    read: R`Three curves over \(\theta\in[0,1]\). The peak of the likelihood is the MLE \(h/n\). The peak of the posterior is the MAP estimate.`,
    reason: R`Posterior \(\propto\) prior \(\times\) likelihood, so its peak lies between the other two; more data pulls it toward the likelihood and narrows it. Beta(2, 3) with 4 heads in 5 gives Beta(6, 4): MAP \(=5/8=0.625\), MLE \(=0.8\).`,
    asks: [
      { q: R`The MAP estimate always equals the MLE.`, a: false, why: R`Only under a flat prior. Here the prior pulls the peak from 0.8 down to 0.625.` },
      { q: R`With much more data the posterior would move closer to the likelihood.`, a: true, why: R`In \((a+h-1)/(a+b+n-2)\) the counts \(h\) and \(n\) dominate the fixed \(a,b\) as \(n\) grows.` }
    ] });

  P.push({ id: "flips", fig: "posterior-flips", title: "Posterior probability of two hypotheses as data arrive", topics: [11],
    read: R`Horizontal axis: flips seen so far. Vertical axis: \(P(H\mid\text{data})\). The two curves add to 1 at every point, and they start at the priors. Read one curve and get the other by subtracting from 1.`,
    reason: R`Write the heights before concluding. Here \(H_1:\theta=0.5\), \(H_2:\theta=0.75\), and \(P(H_1\mid D)\) runs \(0.50\to0.36\to0.58\to0.55\to0.82\).`,
    asks: [
      { q: R`After 5 flips the data support \(H_2\) more than \(H_1\).`, a: true, why: R`\(P(H_2\mid D_5)\approx0.64>0.36\). The priors were equal, so the likelihood ratio is \(0.64/0.36\approx1.8>1\).` },
      { q: R`After 20 flips \(P(H_1\mid D)=0.82\), so the next flip is heads with probability 0.82.`, a: false, why: R`0.82 is belief in a hypothesis, not a chance of heads. The predictive probability is \(0.82(0.5)+0.18(0.75)=0.545\).` },
      { q: R`A posterior probability can fall at first and still end up the larger one.`, a: true, why: R`\(P(H_1\mid D)\) drops to 0.36 and finishes at 0.82. Each update multiplies by a new likelihood.` },
      { q: R`Starting from different priors, the same data would give the same curves.`, a: false, why: R`Posterior \(\propto\) likelihood \(\times\) prior, so the curves would start elsewhere and stay shifted.` }
    ] });

  P.push({ id: "unusual", wide: true, fig: "unusual-point", title: "Scatter with one unusual point", topics: [13],
    read: R`Compare the fitted line with the point and without it. Unusual in \(x\) is high leverage. Unusual in \(y\) given \(x\) is an outlier.`,
    reason: R`A point is influential when removing it moves the line a lot. That needs both: far in \(x\) <em>and</em> off the trend.`,
    asks: [
      { q: R`Every high-leverage point is influential.`, a: false, why: R`In the middle panel the point is far in \(x\) but on the trend, and the line barely moves.` },
      { q: R`An outlier near \(\bar x\) changes the slope very little.`, a: true, why: R`Its leverage is small, so it mostly shifts the intercept, as in the first panel.` }
    ] });

  P.push({ id: "residuals", wide: true, fig: "residual-patterns", title: "Residuals against fitted values", topics: [13],
    read: R`Horizontal axis: fitted value \(\hat y\). Vertical axis: residual \(e\). Check two things only: is the cloud centred on 0 everywhere, and is its vertical spread the same everywhere?`,
    reason: R`Even band: the assumptions look fine. Funnel centred at 0: the error variance is not constant, so \(\hat\beta\) stays unbiased but the usual standard errors, tests and intervals are invalid. Curve: the mean function is wrong, so add \(x^2\) or transform.`,
    asks: [
      { q: R`A funnel-shaped residual plot implies the least-squares coefficients are biased.`, a: false, why: R`Unbiasedness needs only \(E[\varepsilon\mid X]=0\). A funnel concerns the spread, not the mean; it invalidates the standard errors.` },
      { q: R`A U-shaped residual plot suggests a missing curved term.`, a: true, why: R`The residuals are systematically positive at the ends and negative in the middle, so the mean function is misspecified.` },
      { q: R`A Q–Q plot of residuals checks constant variance.`, a: false, why: R`A Q–Q plot checks the normal shape of the residuals. Spread against fitted values is what checks constant variance.` }
    ] });

  P.push({ id: "polyfits", wide: true, fig: "polynomial-fits", title: "The same data with three polynomial fits", topics: [14],
    read: R`A low degree misses the curvature. A very high degree passes close to every point and swings wildly near the edges.`,
    reason: R`Training RSS ranks the highest degree best, because the models are nested. Expected test error ranks the middle one best.`,
    asks: [
      { q: R`The wiggliest fit has the smallest training RSS.`, a: true, why: R`A degree-14 polynomial contains the lower-degree fits as special cases, so its RSS cannot be larger.` },
      { q: R`So the wiggliest fit predicts new data best.`, a: false, why: R`It follows the noise. On new data its high variance outweighs its low bias.` }
    ] });

  P.push({ id: "biasvar", fig: "bias-variance", title: "Bias², variance and test error against complexity", topics: [14],
    read: R`Bias² falls, variance rises and the noise \(\sigma^2\) is flat. Expected test error is their sum, which is U-shaped. Training error keeps falling.`,
    reason: R`Left of the minimum the model underfits (bias dominates); right of it the model overfits (variance dominates). The gap between test and training error widens with complexity.`,
    asks: [
      { q: R`Expected test error can fall below \(\sigma^2\).`, a: false, why: R`It equals bias² + variance + \(\sigma^2\), and the first two terms are never negative.` },
      { q: R`The best model is the one with zero bias.`, a: false, why: R`The best model minimises the sum. Driving bias to zero usually costs more in variance than it saves.` },
      { q: R`Collecting more data mainly lowers the variance curve.`, a: true, why: R`Bias comes from the model class; variance comes from estimating it with limited data.` }
    ] });

  P.push({ id: "cv", fig: "train-vs-cv", title: "Training error and cross-validation error", topics: [14],
    read: R`Horizontal axis: complexity. The training curve only goes down. The CV curve is U-shaped and its lowest point is the best degree. Bars are \(\pm1\) SE; the dotted line is the minimum plus one SE.`,
    reason: R`Report the CV minimum (degree 4 here, 14.5). The one-standard-error rule picks the simplest model on or under the dotted line: degree 3, since \(16.0\le14.5+1.8=16.3\).`,
    asks: [
      { q: R`Degree 8 should be chosen because it has the smallest training MSE.`, a: false, why: R`Training MSE always falls with degree. Degree 8 has CV error 27 against 14.5 at degree 4: it overfits.` },
      { q: R`A single validation split that reports a lower minimum than 5-fold CV is therefore more reliable.`, a: false, why: R`A lower number is not a more reliable one. One split depends on which points were held out; 5-fold averages five such errors.` }
    ] });

  P.push({ id: "aicbic", fig: "aic-bic", title: "AIC and BIC against model size", topics: [15],
    read: R`Each criterion is a fit term that falls plus a penalty that rises, so each curve is U-shaped. The ringed points are the minima.`,
    reason: R`BIC charges \(\log n\) per parameter against 2 for AIC, so for \(n\ge8\) its minimum is at the same size or a smaller one. Here AIC picks 4 predictors and BIC picks 3.`,
    asks: [
      { q: R`AIC and BIC always choose the same model.`, a: false, why: R`They use different penalties. In this plot the minima are at 4 and 3 predictors.` },
      { q: R`The fit term alone would choose the largest model.`, a: true, why: R`\(n\log(RSS/n)\) never increases when a predictor is added.` }
    ] });

  P.push({ id: "paths", wide: true, fig: "coefficient-paths", title: "Coefficient paths against the penalty", topics: [16],
    read: R`Horizontal axis: the penalty \(\lambda\). Vertical axis: the coefficients. At the far left the values are the least-squares estimates. Ask one question: does any curve touch exactly 0 at a finite \(\lambda\) and stay there?`,
    reason: R`Yes means lasso (Plot B). A smooth decay toward 0 without touching means ridge (Plot A).`,
    asks: [
      { q: R`In Plot A, increasing \(\lambda\) shrinks the coefficients, so the training RSS decreases.`, a: false, why: R`Least squares minimises RSS over all \(\beta\). Any other coefficient vector has RSS at least as large, so training RSS is non-decreasing in \(\lambda\).` },
      { q: R`Plot B is a lasso path.`, a: true, why: R`Its curves reach exactly 0 one after another and stay there, which only an \(L_1\) penalty produces.` },
      { q: R`Once lasso sets a coefficient to 0, the fit equals least squares on the remaining predictors.`, a: false, why: R`The remaining coefficients are still penalised, so they are shrunk compared with least squares.` }
    ] });

  P.push({ id: "geometry", wide: true, fig: "penalty-geometry", title: "Diamond or circle with RSS ellipses", topics: [16, 17],
    read: R`The ellipses are contours of RSS around the least-squares estimate. The shape at the origin is the constraint region. The solution is where the smallest ellipse first touches that region.`,
    reason: R`The diamond has corners on the axes, so the first touch is often on an axis and one coefficient is exactly 0. A circle has no corners: both coefficients shrink and neither is 0.`,
    asks: [
      { q: R`A larger \(\lambda\) corresponds to a larger constraint region.`, a: false, why: R`A stronger penalty forces smaller coefficients, which is a smaller region.` },
      { q: R`With the diamond, the solution here has \(\hat\beta_2=0\).`, a: true, why: R`The ellipse first touches the diamond at its corner on the \(\beta_1\) axis.` }
    ] });

  P.push({ id: "sigmoid", fig: "sigmoid-threshold", title: "Sigmoid with a threshold line", topics: [18],
    read: R`Horizontal axis: the score \(\eta\). Vertical axis: the probability. Find \(\eta\), go up to the curve, read \(\hat\pi\), and compare it with the threshold \(c\).`,
    reason: R`\(\hat\pi\ge c\iff\eta\ge\log\frac{c}{1-c}\). At \(c=0.5\) that is \(\eta\ge0\); at \(c=0.8\) it is \(\eta\ge\log4=1.39\).`,
    asks: [
      { q: R`A score of \(\eta=1\) is classified as 1 at threshold \(c=0.8\).`, a: false, why: R`\(\sigma(1)=0.73<0.8\); equivalently \(1&lt; \log4=1.39\).` },
      { q: R`Equal steps in \(\eta\) give equal steps in probability.`, a: false, why: R`The curve is steepest at \(\hat\pi=0.5\) and flat near 0 and 1. Equal steps in \(\eta\) are equal steps in log-odds.` }
    ] });

  P.push({ id: "boundary", fig: "decision-boundary", title: "Decision boundary in the plane", topics: [18],
    read: R`The line is where \(\hat\pi=c\). One side is predicted 1 and the other 0.`,
    reason: R`Set \(\beta_0+\beta_1x_1+\beta_2x_2=\log\frac{c}{1-c}\) and solve for \(x_2\). Changing \(c\) changes only the intercept, so the line shifts and stays parallel.`,
    asks: [
      { q: R`The boundary of logistic regression is curved because the sigmoid is curved.`, a: false, why: R`\(\hat\pi=c\) exactly when \(\eta\) equals a constant, and \(\eta\) is linear in \(x\): a straight line.` },
      { q: R`Raising the threshold shrinks the region predicted as 1.`, a: true, why: R`A larger \(c\) demands a larger score, which moves the line into the predict-1 side.` },
      { q: R`Doubling every coefficient moves the \(c=0.5\) boundary.`, a: false, why: R`\(2\eta=0\) and \(\eta=0\) are the same line. Only the probabilities become sharper.` }
    ] });

  P.push({ id: "metrics", fig: "metrics-threshold", title: "Sensitivity, specificity and precision against the threshold", topics: [19],
    read: R`Horizontal axis: the threshold \(c\). Read each curve at the thresholds being compared and write the values down.`,
    reason: R`Raising \(c\) predicts fewer positives, so sensitivity can only fall and specificity can only rise. Precision can move either way.`,
    asks: [
      { q: R`Some threshold maximises sensitivity and specificity at the same time.`, a: false, why: R`They move in opposite directions as \(c\) changes, so in general one is traded for the other.` },
      { q: R`If missing a positive case is the costly error, the threshold should be lowered.`, a: true, why: R`Lowering \(c\) raises sensitivity, which reduces false negatives.` }
    ] });

  P.push({ id: "poisson", fig: "poisson-fit", title: "Counts with a fitted exponential mean", topics: [19],
    read: R`Points are observed counts. The curve is the fitted mean \(\hat\mu=e^{\hat\beta_0+\hat\beta_1x}\).`,
    reason: R`Each unit of \(x\) <em>multiplies</em> the mean by \(e^{\hat\beta_1}\) (here 1.5). The scatter widens as the mean grows because a Poisson variance equals its mean.`,
    asks: [
      { q: R`The expected count increases by \(\hat\beta_1\) for each unit of \(x\).`, a: false, why: R`The model is linear in \(\log\mu\), so the effect is multiplicative: a factor \(e^{\hat\beta_1}\).` },
      { q: R`Wider scatter at large \(x\) violates the Poisson model.`, a: false, why: R`It is expected: the variance equals the mean, and the mean is larger there.` }
    ] });

  P.push({ id: "xnor", wide: true, fig: "xnor-spaces", title: "Input space and hidden space", topics: [18, 20],
    read: R`Left: the four inputs with their classes. Right: the same inputs after the hidden layer, plotted by the two hidden activations \((a_1,a_2)\).`,
    reason: R`The output neuron draws one straight line in hidden space (set its score to 0). If the classes sit on opposite sides there, the network classifies every input correctly.`,
    asks: [
      { q: R`One neuron can separate the classes in the left panel.`, a: false, why: R`The classes sit on opposite corners of the square, and no single line separates opposite corners.` },
      { q: R`The hidden layer has made the classes linearly separable.`, a: true, why: R`In the right panel the line \(a_1+a_2=0.5\) has both class-1 points above it and the class-0 point below.` }
    ] });

  /* ---------- tables ---------- */
  T.push({ id: "pmf", title: "PMF table", topics: [2, 3],
    head: [R`\(x\)`, "0", "1", "2", "3"], rows: [[R`\(P(X=x)\)`, "0.2", "0.3", "0.4", "0.1"]],
    read: R`Check that the row adds to 1 (or use that to solve for an unknown constant).`,
    reason: R`\(E[X]=\sum x\,p=1.4\). \(E[X^2]=\sum x^2p=2.8\). \(\operatorname{Var}(X)=2.8-1.4^2=0.84\). \(F(1)=0.5\). \(P(1\le X\le2)=0.7\).`,
    asks: [
      { q: R`The most likely value equals the mean.`, a: false, why: R`The mode is 2 and the mean is 1.4.` },
      { q: R`\(E[2X+1]=3.8\).`, a: true, why: R`\(E[aX+b]=aE[X]+b=2(1.4)+1\).` }
    ] });

  T.push({ id: "twoway", title: "Two-way count table", topics: [2],
    head: ["", "Success", "Fail", "Total"], rows: [["Treatment", "30", "20", "50"], ["Control", "20", "30", "50"], ["Total", "50", "50", "100"]],
    read: R`Joint probability: a cell divided by the grand total. Marginal: a row or column total divided by the grand total. Conditional: a cell divided by <em>its own row or column total</em>.`,
    reason: R`\(P(S)=0.5\). \(P(S\mid T)=30/50=0.6\). \(P(T\mid S)=30/50=0.6\).`,
    asks: [
      { q: R`Success and treatment are independent.`, a: false, why: R`\(P(S\mid T)=0.6\ne P(S)=0.5\).` }
    ] });

  T.push({ id: "raw", title: "Raw data to an estimate and its standard error", topics: [8, 9],
    head: ["Observation", "3", "1", "2", "4", "0", "2"], rows: [[R`\((x_i-\bar x)^2\)`, "1", "1", "0", "4", "4", "0"]],
    read: R`Add the first row for the mean, then build the second row yourself.`,
    reason: R`\(\bar x=12/6=2\). Sum of squares \(=10\). \(s^2=10/5=2\) (divide by \(n-1\)); the MLE of \(\sigma^2\) is \(10/6=1.67\). \(SE(\bar x)=\sqrt{s^2/n}=0.577\).`,
    asks: [
      { q: R`\(s^2\) and the maximum likelihood estimate of \(\sigma^2\) are equal.`, a: false, why: R`They divide the same sum by \(n-1\) and by \(n\): 2 against 1.67.` },
      { q: R`Under a Poisson model, \(\hat\lambda=2\) with standard error \(\sqrt{2/6}\).`, a: true, why: R`\(\hat\lambda=\bar x\) and \(\operatorname{Var}(\bar X)=\lambda/n\).` }
    ] });

  T.push({ id: "twogroup", title: "Two-group summary table", topics: [7, 8],
    head: ["Group", R`\(n\)`, "Mean", "SD"], rows: [["A", "50", "12", "4"], ["B", "50", "10", "3"]],
    read: R`Each row gives what the Welch statistic needs: size, mean and standard deviation.`,
    reason: R`\(SE=\sqrt{\tfrac{4^2}{50}+\tfrac{3^2}{50}}=\sqrt{0.5}=0.707\). \(T=(12-10)/0.707=2.83>1.96\): reject equal means. 95% interval for the difference: \(2\pm1.96(0.707)=(0.61,\,3.39)\).`,
    asks: [
      { q: R`A significant difference means the effect is large.`, a: false, why: R`Significance measures the difference against its standard error. With large \(n\) a tiny difference is significant.` },
      { q: R`If the groups were randomised, the difference can be read as a causal effect.`, a: true, why: R`Randomisation balances every other cause on average, so the groups differ only in treatment.` }
    ] });

  T.push({ id: "ols", title: "Small data table to a least-squares line", topics: [12],
    head: [R`\(x\)`, R`\(y\)`, R`\(x-\bar x\)`, R`\(y-\bar y\)`, "Product", R`\((x-\bar x)^2\)`],
    rows: [["0", "1", "−1.5", "−2", "3", "2.25"], ["1", "3", "−0.5", "0", "0", "0.25"], ["2", "2", "0.5", "−1", "−0.5", "0.25"], ["3", "6", "1.5", "3", "4.5", "2.25"], ["", "", "", "Sums", "7", "5"]],
    read: R`Only the first two columns are given. Add the other four yourself and total the last two.`,
    reason: R`\(\hat\beta_1=7/5=1.4\). \(\hat\beta_0=\bar y-\hat\beta_1\bar x=3-2.1=0.9\). Residuals \(0.1,\,0.7,\,-1.7,\,0.9\) add to 0. \(R^2=1-4.2/14=0.70\).`,
    asks: [
      { q: R`The fitted line passes through \((\bar x,\bar y)\).`, a: true, why: R`\(\hat\beta_0=\bar y-\hat\beta_1\bar x\) means \(\hat y=\bar y\) at \(x=\bar x\): \(0.9+1.4(1.5)=3\).` }
    ] });

  T.push({ id: "coef", title: "Regression coefficient table", topics: [12, 13],
    head: ["", "Estimate", "Std. error", R`\(t\)`, R`\(p\)`], rows: [["Intercept", "2.10", "0.80", "2.63", "0.012"], [R`\(x_1\)`, "1.50", "0.50", "3.00", "0.004"], [R`\(x_2\)`, "−0.20", "0.40", "−0.50", "0.620"]],
    read: R`\(t\) is the estimate divided by its standard error. Each estimate is a change in mean \(y\) per unit of that predictor <em>holding the others fixed</em>.`,
    reason: R`Interval: estimate \(\pm\,t_{\text{crit}}\times\) SE. For \(x_1\): \(1.5\pm2(0.5)\approx(0.5,\,2.5)\), which excludes 0.`,
    asks: [
      { q: R`The table shows that \(x_2\) has no relationship with \(y\).`, a: false, why: R`It shows no evidence of an effect <em>given that \(x_1\) is in the model</em>. Alone, \(x_2\) could still be related to \(y\).` }
    ] });

  T.push({ id: "subsets", title: "Subsets and their RSS", topics: [15],
    head: ["Subset", "none", "{1}", "{2}", "{3}", "{1,2}", "{1,3}", "{2,3}", "{1,2,3}"], rows: [["RSS", "100", "60", "70", "90", "50", "40", "35", "30"]],
    read: R`Best subset takes the smallest RSS <em>within each size</em>. Forward selection keeps what it has and adds the single best predictor.`,
    reason: R`Best subset: {1}, then {2,3}, then {1,2,3}. Forward: {1} → {1,3} (40) → {1,2,3}. They differ at size 2. Sizes are then compared with AIC, BIC, adjusted \(R^2\) or CV, never with RSS.`,
    asks: [
      { q: R`Forward selection always finds the best subset of each size.`, a: false, why: R`At size 2 it reaches {1,3} with RSS 40, while {2,3} has RSS 35.` },
      { q: R`Best subset with 3 predictors fits 8 models.`, a: true, why: R`Each predictor is in or out: \(2^3=8\).` }
    ] });

  T.push({ id: "aic", title: "Models with their RSS to AIC and BIC", topics: [15],
    head: [R`\(p\)`, "RSS", R`\(k=p+2\)`, R`\(n\log(RSS/n)\)`, "AIC", "BIC"], rows: [["1", "80", "3", "23.50", "29.50", "35.24"], ["2", "60", "4", "9.12", "17.12", "24.76"], ["3", "59", "5", "8.28", "18.28", "27.84"]],
    note: R`\(n=50\), \(\log50=3.91\). \(AIC=n\log(RSS/n)+2k\), \(BIC=n\log(RSS/n)+k\log n\).`,
    read: R`Only \(p\) and RSS are given. Build the other columns, then pick the smallest value in each criterion column.`,
    reason: R`Both choose \(p=2\). Going from RSS 60 to 59 improves the fit term by 0.84, which does not pay for a parameter costing 2 (AIC) or 3.91 (BIC).`,
    asks: [
      { q: R`The model with \(p=3\) is best because its RSS is smallest.`, a: false, why: R`RSS always falls when a predictor is added. AIC \(18.28>17.12\) and BIC \(27.84>24.76\) both prefer \(p=2\).` }
    ] });

  T.push({ id: "aicn", title: "AIC and BIC as the sample grows", topics: [15],
    head: [R`\(n\)`, R`\(-2\hat\ell\)`, R`AIC \(=-2\hat\ell+6\)`, R`\(3\log n\)`, "BIC"], rows: [["25", "150", "156", "9.66", "159.66"], ["100", "147", "153", "13.82", "160.82"], ["400", "145", "151", "17.97", "162.97"]],
    note: R`A model with \(k=3\) parameters fitted at three sample sizes.`,
    read: R`Build the table row by row before comparing anything.`,
    reason: R`The AIC penalty \(2k\) does not depend on \(n\). The BIC penalty \(k\log n\) grows with \(n\).`,
    asks: [
      { q: R`Down this table AIC decreases while BIC increases.`, a: true, why: R`AIC: \(156\to153\to151\). BIC: \(159.66\to160.82\to162.97\).` }
    ] });

  T.push({ id: "adj", title: "R² and adjusted R² for nested models", topics: [15],
    head: ["Degree", R`\(q=p+1\)`, "RSS", R`\(R^2\)`, R`Adjusted \(R^2\)`], rows: [["2", "3", "80", "0.6000", "0.5830"], ["3", "4", "78", "0.6100", "0.5846"]],
    note: R`\(n=50\), \(TSS=200\). \(R^2=1-RSS/TSS\). Adjusted \(R^2=1-\dfrac{RSS/(n-q)}{TSS/(n-1)}\).`,
    read: R`\(R^2\) rises with degree by construction, so it cannot choose between the rows.`,
    reason: R`Adjusted \(R^2\) charges each model for its parameters: \(1-\tfrac{80/47}{200/49}=0.5830\) and \(1-\tfrac{78/46}{200/49}=0.5846\). Degree 3 is slightly ahead.`,
    asks: [
      { q: R`Adjusted \(R^2\) can decrease when a predictor is added.`, a: true, why: R`If RSS falls by less than the loss of one degree of freedom costs, \(RSS/(n-q)\) rises.` }
    ] });

  T.push({ id: "folds", title: "Cross-validation errors by fold", topics: [14],
    head: [R`\(\lambda\)`, "Fold 1", "Fold 2", "Fold 3", "CV = average"], rows: [["0", "8", "5", "8", "7"], ["1", "5", "6", "4", "5"], ["10", "7", "7", "7", "7"]],
    read: R`Average <em>across the folds for each candidate</em>. Never average down a column.`,
    reason: R`The smallest average is 5, so \(\lambda^{*}=1\). Then refit with \(\lambda^{*}\) on all the non-test data and evaluate once on the test set.`,
    asks: [
      { q: R`It is valid to choose \(\lambda\) by test-set error and report that same error as the model's performance.`, a: false, why: R`The minimum over candidates is optimistic, because the test set was used for selection.` }
    ] });

  T.push({ id: "ridge", title: "Ridge and lasso estimates", topics: [16],
    head: [R`Least squares \(b\)`, "Ridge", "Lasso"], rows: [["3", "1.5", "2.5"], ["0.4", "0.2", "0"], ["−2", "−1", "−1.5"]],
    note: R`One standardised predictor with \(\gamma=\sum x_i^2=8\) and \(\lambda=8\). Ridge \(=b\,\dfrac{\gamma}{\gamma+\lambda}=\dfrac b2\). Lasso \(=\operatorname{sign}(b)\big(|b|-\tfrac{\lambda}{2\gamma}\big)_+=\operatorname{sign}(b)\,(|b|-0.5)_+\).`,
    read: R`Ridge multiplies every coefficient by the same factor. Lasso subtracts the same amount from every coefficient and stops at 0.`,
    reason: R`So ridge never produces an exact 0, while lasso sets small coefficients (here 0.4) to exactly 0. With eigenvalues 100 and 1, \(\lambda=9\) turns them into 109 and 10: the condition number falls from 100 to 10.9.`,
    asks: [
      { q: R`Ridge regression performs variable selection.`, a: false, why: R`The factor \(\gamma/(\gamma+\lambda)\) is positive for every finite \(\lambda\), so no coefficient becomes 0.` }
    ] });

  T.push({ id: "scores", title: "Predicted probabilities to a confusion matrix", topics: [19],
    head: [R`\(i\)`, "1", "2", "3", "4", "5", "6", "7", "8"], rows: [[R`\(y_i\)`, "1", "1", "0", "1", "0", "1", "0", "0"], [R`\(\hat\pi_i\)`, "0.92", "0.85", "0.74", "0.66", "0.58", "0.45", "0.30", "0.12"]],
    read: R`Mark \(\hat y=1\) wherever \(\hat\pi\ge c\) (equal counts as 1). Count the four cells. Then compute.`,
    reason: R`At \(c=0.5\): TP 3, FP 2, FN 1, TN 2, so accuracy \(5/8\), sensitivity \(3/4\), specificity \(2/4\), precision \(3/5\). At \(c=0.7\): TP 2, FP 1, FN 2, TN 3, so accuracy \(5/8\), sensitivity \(2/4\), specificity \(3/4\), precision \(2/3\).`,
    asks: [
      { q: R`Lowering the threshold cannot decrease sensitivity.`, a: true, why: R`More cases are predicted 1, so TP can only rise while the number of actual positives is fixed.` },
      { q: R`Lowering \(c\) from 0.7 to 0.5 increases precision here.`, a: false, why: R`Precision goes from \(2/3=0.667\) to \(3/5=0.60\). Precision is not monotone in \(c\).` }
    ] });

  T.push({ id: "expb", title: "Logistic or Poisson coefficient table", topics: [18, 19],
    head: ["Model", R`\(\hat\beta\)`, R`\(e^{\hat\beta}\)`, "Meaning per one unit of x"], rows: [["Logistic", "0.8", "2.23", "odds of Y = 1 multiplied by 2.23"], ["Logistic", "−0.5", "0.61", "odds multiplied by 0.61 (39% lower)"], ["Poisson", "0.4", "1.49", "expected count multiplied by 1.49"], ["Poisson", "−0.22", "0.80", "expected count 20% lower"]],
    read: R`Exponentiate the coefficient. In a logistic model it multiplies the odds; in a Poisson model it multiplies the expected count.`,
    reason: R`Both models are linear on a log scale (log-odds, log-mean), so effects are multiplicative on the natural scale.`,
    asks: [
      { q: R`A logistic coefficient of 0.8 raises the probability by 0.8 per unit.`, a: false, why: R`It adds 0.8 to the log-odds. The change in probability depends on the starting probability.` },
      { q: R`A negative Poisson coefficient can produce a negative expected count.`, a: false, why: R`\(\hat\mu=e^{\eta}>0\) for every \(\eta\).` }
    ] });

  T.push({ id: "glm", title: "The three GLMs side by side", topics: [19],
    head: ["Model", "Values of Y", R`\(Y\mid x\)`, R`Link \(g(\mu)\)`, "Inverse link"], rows: [["Linear", "any real number", R`\(\mathcal N(\mu,\sigma^2)\)`, R`\(\mu\) (identity)`, R`\(\eta\)`], ["Logistic", "0 or 1", R`Bernoulli\((\mu)\)`, R`\(\log\frac{\mu}{1-\mu}\) (logit)`, R`\(\dfrac{1}{1+e^{-\eta}}\)`], ["Poisson", "0, 1, 2, …", R`Poisson\((\mu)\)`, R`\(\log\mu\)`, R`\(e^{\eta}\)`]],
    read: R`All three share the same linear predictor \(\eta=\beta_0+x^\top\beta\). They differ in the response distribution and the link.`,
    reason: R`The link maps the allowed range of the mean onto the whole real line, so \(\eta\) can take any value.`,
    asks: [
      { q: R`The log link guarantees a positive fitted mean.`, a: true, why: R`The inverse link is \(e^{\eta}\), which is positive for every \(\eta\).` }
    ] });

  T.push({ id: "bayes", title: "Hypotheses table", topics: [11],
    head: ["Hypothesis", "Prior", "Likelihood of HH", "Product", "Posterior"], rows: [[R`\(H_1:\theta=0.5\)`, "0.5", "0.25", "0.125", "0.281"], [R`\(H_2:\theta=0.8\)`, "0.5", "0.64", "0.320", "0.719"], ["Sum", "", "", "0.445", "1"]],
    read: R`Multiply prior by likelihood across each row, add the product column, then divide each product by that sum.`,
    reason: R`Posterior for \(H_2\): \(0.320/0.445=0.719\). Predictive: \(P(\text{next head})=0.281(0.5)+0.719(0.8)=0.716\).`,
    asks: [
      { q: R`The posterior column always adds to 1.`, a: true, why: R`Each product is divided by the sum of the products.` }
    ] });

  T.push({ id: "network", title: "Network evaluation table", topics: [20],
    head: [R`\(x_1\)`, R`\(x_2\)`, R`\(z_1\)`, R`\(z_2\)`, R`\(a_1\)`, R`\(a_2\)`, "Output score", R`\(\hat y\)`],
    rows: [["0", "0", "−18", "6", "< 0.01", "> 0.99", "> 5.88", "1"], ["0", "1", "−6", "−6", "< 0.01", "< 0.01", "< −5.76", "0"], ["1", "0", "−6", "−6", "< 0.01", "< 0.01", "< −5.76", "0"], ["1", "1", "6", "−18", "> 0.99", "< 0.01", "> 5.88", "1"]],
    note: R`\(a_1=\sigma(-18+12x_1+12x_2)\), \(a_2=\sigma(6-12x_1-12x_2)\), output score \(=-6+12a_1+12a_2\), and \(\hat y=1\) when the score is at least 0.`,
    read: R`Three steps per row: put the inputs into each hidden score; turn each score into on (near 1) or off (near 0); put the activations into the output score and check its sign.`,
    reason: R`To identify a gate with equal weights \(w\), look at the score at \((0,0)\), with one input on, and with both on. Signs \(-,-,+\) mean AND; \(-,+,+\) mean OR; \(+,-,-\) mean NOR. Here \(a_1\) is AND, \(a_2\) is NOR and the output is OR, which together give XNOR.`,
    asks: [
      { q: R`Replacing the hidden sigmoids by the identity would still compute this function.`, a: false, why: R`The whole network would collapse to one linear score in \(x\), and one line cannot separate these classes.` },
      { q: R`The output probability is strictly between 0 and 1 for every input.`, a: true, why: R`A sigmoid of a finite score never reaches 0 or 1. The threshold does the classifying.` }
    ] });

  const STEPS = [
    ["Axes or columns", "Say what each axis or column measures, with units."],
    ["Numbers", "Write the values you read or compute before any conclusion."],
    ["Pattern", "Name it: funnel, U-shape, exact zero, crossing, smallest row."],
    ["Concept", "Link the pattern to the rule or assumption it bears on."],
    ["Verdict", "State the consequence. A two-part statement is true only if both parts hold."]
  ];
  window.EXAMKIT = { plots: P, tables: T, steps: STEPS };
})();
