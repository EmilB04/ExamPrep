import type { Question } from './content'

// Exam-only question bank for Scientific Methods, Ethics and Writing.
// Covers the same lectures as the lesson quizzes, but every scenario and
// number is new, so the practice exam tests transfer rather than recall of
// questions already seen in the course.

type Q = [
  question: string,
  options: string[],
  answer: number,
  explanation: string,
]

const build = (prefix: string, items: Q[]): Question[] =>
  items.map(([question, options, answer, explanation], i) => ({
    id: `${prefix}-${i + 1}`,
    question,
    options,
    answer,
    explanation,
  }))

const sampling = build('sm-exam-sampling', [
  [
    'A gym takes its membership list, picks a random starting point, and then selects every 20th member. Which sampling method is this?',
    ['Simple random', 'Cluster', 'Systematic', 'Quota'],
    2,
    'Selecting every k-th member after a random start is systematic sampling.',
  ],
  [
    'A university divides its students by faculty and then draws a random sample from every faculty. Which method is this?',
    ['Cluster', 'Stratified', 'Snowball', 'Convenience'],
    1,
    'Sampling from every subgroup is stratified sampling. Cluster sampling would select only some groups.',
  ],
  [
    'Forty schools exist in a region. A researcher randomly picks five schools and surveys every pupil in them. Which method is this?',
    ['Stratified', 'Systematic', 'Judgemental', 'Cluster'],
    3,
    'Randomly choosing a few naturally occurring groups and including all their members is cluster sampling.',
  ],
  [
    'A pop-up in a fitness app invites users to answer a survey, and those who want to take part do so. What is the main weakness?',
    [
      'Respondents may differ systematically from users who ignore the pop-up',
      'Every user had an equal chance of selection',
      'The sample is guaranteed to be too small',
      'The method requires a complete sampling frame',
    ],
    0,
    'This is volunteer (self-selection) sampling. People who choose to respond may differ from those who do not, which creates sampling bias.',
  ],
  [
    'An interviewer must collect 60 men and 40 women and stops each group once its quota is filled, recruiting whoever passes in a hallway. Which method is this?',
    ['Stratified', 'Quota', 'Simple random', 'Cluster'],
    1,
    'Quota sampling fills fixed counts per category, but selection within each category is not random, unlike stratified sampling.',
  ],
  [
    'A study of informal gig workers cannot find a list of them, so each participant refers colleagues. Why is this method chosen?',
    [
      'It gives everyone an equal chance of selection',
      'It removes all sampling bias',
      'It reaches hidden groups that have no sampling frame',
      'It guarantees proportional subgroups',
    ],
    2,
    'Snowball sampling reaches hard-to-find populations through social networks, at the cost of a sample shaped by those networks.',
  ],
  [
    'A list of apartments is ordered so that every 10th entry is a corner unit. A researcher selects every 10th apartment. What is the risk?',
    [
      'The sample is non-probability by definition',
      'The sample may contain only corner units because of the repeating pattern',
      'Systematic sampling needs a population under 100',
      'There is no risk; systematic sampling is always unbiased',
    ],
    1,
    'Systematic sampling becomes biased when the list has a pattern that repeats at the same interval as k.',
  ],
  [
    'Of 12,000 students, 300 are surveyed. Their average weekly study hours is 14.2. What is 14.2?',
    [
      'A population parameter',
      'A test statistic',
      'A sample statistic',
      'A sampling frame',
    ],
    2,
    'A value calculated from the sample is a sample statistic. The true average for all 12,000 students would be the population parameter.',
  ],
  [
    'Smartphone brand is coded Apple = 1, Samsung = 2, Xiaomi = 3. What level of measurement is it?',
    ['Nominal', 'Ordinal', 'Interval', 'Ratio'],
    0,
    'The numbers are only labels. Samsung is not "more" than Apple, so the variable is nominal.',
  ],
  [
    'Clothing size recorded as S, M, L, XL is which level of measurement?',
    ['Nominal', 'Ratio', 'Interval', 'Ordinal'],
    3,
    'The sizes have a clear order, but the steps between them are not guaranteed equal, so the variable is ordinal.',
  ],
  [
    'Which variable is measured at the interval level?',
    [
      'Reaction time in milliseconds',
      'Temperature in Fahrenheit',
      'Number of clicks on a page',
      'Preferred operating system',
    ],
    1,
    'Fahrenheit has equal intervals but 0 °F is not an absence of temperature, so it is interval. Reaction time and clicks have a true zero (ratio).',
  ],
  [
    'Which statement is only meaningful for ratio data?',
    [
      'Participant A ranked higher than participant B',
      'Participant A chose a different browser than participant B',
      'Participant A took twice as long as participant B',
      'Participant A is in a different category than participant B',
    ],
    2,
    '"Twice as long" needs a true zero, which only ratio data have.',
  ],
  [
    'A researcher wants a Pearson (product-moment) correlation. What is the lowest level of measurement both variables need?',
    ['Nominal', 'Ordinal', 'Interval', 'Ratio'],
    2,
    'Pearson correlation is allowed from the interval level upward. Ordinal data allow rank correlation instead.',
  ],
  [
    'Preferred study location (library, home, café) is compared between two faculties. Which analysis fits this data?',
    [
      'Mean and standard deviation',
      'Percentages and a chi-square test',
      'An independent t-test',
      'Pearson correlation',
    ],
    1,
    'Study location is nominal. Nominal data allow the mode, percentages, and chi-square, not means or t-tests.',
  ],
  [
    'A newsletter survey collects 5,000 responses; a second study draws 400 people at random from the full population. Which supports generalisation better?',
    [
      'The 5,000 newsletter responses, because the sample is bigger',
      'The 400 random participants, because the sample is representative',
      'Both are equally good',
      'Neither, because samples can never generalise',
    ],
    1,
    'A large self-selected sample stays biased. A smaller probability sample gives a better basis for generalising.',
  ],
])

const central = build('sm-exam-central', [
  [
    'What is the mean of 4, 9, 6, 11, 5?',
    ['6', '7', '9', '35'],
    1,
    'Sum = 35, n = 5, so the mean is 35 / 5 = 7.',
  ],
  [
    'What is the median of 12, 7, 15, 9, 20, 10?',
    ['10', '12', '11', '12.2'],
    2,
    'Sorted: 7, 9, 10, 12, 15, 20. With an even count, average the two middle values: (10 + 12) / 2 = 11.',
  ],
  [
    'What is the mode of 2, 6, 6, 3, 8, 3, 6?',
    ['3', '6', '3 and 6', 'No mode'],
    1,
    '6 occurs three times and 3 occurs twice, so 6 is the single mode.',
  ],
  [
    'How many modes does the dataset 1, 4, 7, 10, 13 have?',
    ['None', 'One', 'Two', 'Five'],
    0,
    'Every value occurs exactly once, so there is no mode.',
  ],
  [
    'Annual salaries in a sample range from 28,000 to 91,000. What is the range?',
    ['91,000', '59,500', '28,000', '63,000'],
    3,
    'Range = maximum − minimum = 91,000 − 28,000 = 63,000.',
  ],
  [
    'The value 100 is added to the dataset 10, 12, 14. What happens to the mean and the median?',
    [
      'Mean 12 → 34; median 12 → 13',
      'Mean 12 → 13; median 12 → 34',
      'Both stay at 12',
      'Mean 12 → 34; median stays 12',
    ],
    0,
    'New mean = 136 / 4 = 34. New median = (12 + 14) / 2 = 13. The outlier pulls the mean far more than the median.',
  ],
  [
    'Monthly streaming minutes per user are dominated by a few extremely heavy users. Which summary best describes a typical user?',
    ['The mean', 'The mode of the user IDs', 'The median', 'The range'],
    2,
    'The data are right-skewed by extreme values. The median resists outliers, so it describes the typical user better than the mean.',
  ],
  [
    'Exam scores have mean 52, median 60, and mode 64. What is the shape of the distribution?',
    [
      'Right-skewed (positive)',
      'Left-skewed (negative)',
      'Symmetric',
      'It cannot be judged from these values',
    ],
    1,
    'Mean < median < mode means a long tail towards low values, which pulls the mean down. That is a left (negative) skew.',
  ],
  [
    'A variable has skewness 0.02 and nearly equal mean and median. What does this suggest?',
    [
      'Strong right skew',
      'Strong left skew',
      'A roughly symmetric distribution',
      'The variable must be nominal',
    ],
    2,
    'Skewness close to zero and mean ≈ median indicate a roughly symmetric distribution.',
  ],
  [
    'SPSS reports kurtosis of −1.4 for a variable. How should you read this?',
    [
      'The distribution is flatter than the normal curve',
      'The distribution is more peaked than the normal curve',
      'The variable is right-skewed',
      'The mean is larger than the median',
    ],
    0,
    'Negative kurtosis means a flatter distribution with lighter tails than the normal curve.',
  ],
  [
    'A variable has variance 49. What is its standard deviation?',
    ['2401', '24.5', '7', '49'],
    2,
    'SD = √variance = √49 = 7, which is back in the original units.',
  ],
  [
    'A sample has SD = 12 and n = 36. What is the standard error of the mean?',
    ['12', '0.33', '6', '2'],
    3,
    'SE = SD / √n = 12 / √36 = 12 / 6 = 2.',
  ],
  [
    'Keeping SD fixed, what happens to the standard error if the sample size is multiplied by four?',
    [
      'It doubles',
      'It is halved',
      'It is divided by four',
      'It does not change',
    ],
    1,
    'SE = SD / √n. Multiplying n by 4 multiplies √n by 2, so the standard error is halved.',
  ],
  [
    'In a roughly normal distribution, about how many observations fall within one standard deviation of the mean?',
    ['About 34%', 'About 50%', 'About 68%', 'About 99%'],
    2,
    'Roughly two thirds (about 68%) lie within ±1 SD, which is "more than half" as the slides put it.',
  ],
  [
    'Faculty is coded 1 to 4 and SPSS reports a mean of 2.3. What should you report instead?',
    [
      'The mean, rounded to 2',
      'The standard deviation',
      'The mode, i.e. the most common faculty',
      'The variance',
    ],
    2,
    'Faculty is nominal. A mean of codes is meaningless; the mode is the appropriate measure.',
  ],
  [
    'You report the median of a skewed variable. Which spread measure belongs with it?',
    ['Standard deviation', 'Interquartile range', 'Variance', 'Standard error'],
    1,
    'The median is paired with the interquartile range; the mean is paired with the standard deviation.',
  ],
  [
    'Eighteen participants each type a text on two keyboard layouts, giving 36 timing measurements. What is n for the paired analysis?',
    ['36', '2', '9', '18'],
    3,
    'In paired data, n counts complete matched pairs: 18 participants, not 36 individual measurements.',
  ],
  [
    'Which consideration should guide the choice of sample size?',
    [
      'The number of pages in the final report',
      'The expected size of the effect and the desired power',
      'How many questions the survey contains',
      'Whatever number is most convenient to divide by',
    ],
    1,
    'Sample size depends on the question, expected effect size, power, acceptable uncertainty, variability, and practical and ethical limits.',
  ],
])

const tTest = build('sm-exam-ttest', [
  [
    'A manufacturer claims a battery lasts 20 hours. A researcher measures 30 batteries and compares their mean to 20. Which test fits?',
    [
      'Paired t-test',
      'Independent two-sample t-test',
      'One-sample t-test',
      'Chi-square test',
    ],
    2,
    'Comparing one sample mean to a known or claimed value is a one-sample t-test.',
  ],
  [
    'The same 15 drivers are tested for reaction time when rested and again after a sleepless night. Which test fits?',
    [
      'Independent two-sample t-test',
      'Paired t-test',
      'One-sample t-test',
      'Levene’s test',
    ],
    1,
    'Two measurements of the same individuals call for a paired (dependent-samples) t-test.',
  ],
  [
    'One class is taught with a flipped classroom and a different class with lectures. Final scores are compared. Which test fits?',
    [
      'Independent two-sample t-test',
      'Paired t-test',
      'One-sample t-test',
      'No test is needed',
    ],
    0,
    'Each student is in only one group, so the two groups are independent.',
  ],
  [
    'Research question: "Does background music affect typing speed?" Which is the independent variable?',
    [
      'Typing speed',
      'The number of participants',
      'The p-value',
      'Background music (present or absent)',
    ],
    3,
    'The independent variable is the condition that is varied: background music. Typing speed is the measured outcome (dependent variable).',
  ],
  [
    'A team tests whether a new onboarding flow changes mean task-completion time. What is the null hypothesis?',
    [
      'The new flow is faster',
      'There is no difference in mean completion time between the flows',
      'The new flow is slower',
      'Completion time is normally distributed',
    ],
    1,
    'H0 usually states "no difference in means". The alternative states that the means differ.',
  ],
  [
    'At α = .05 a test gives p = .07. What is the correct conclusion?',
    [
      'Reject H0',
      'H0 is proven true',
      'Fail to reject H0',
      'The alternative hypothesis is proven',
    ],
    2,
    'p ≥ α, so there is not enough evidence to reject H0. That does not prove H0.',
  ],
  [
    'A researcher sets α = .01 in advance and obtains p = .03. What is the decision?',
    [
      'Reject H0 because p < .05',
      'Fail to reject H0 because p > .01',
      'Reject H0 because p < .01',
      'Switch to α = .05 after seeing the result',
    ],
    1,
    'The decision uses the chosen α. With α = .01, p = .03 is too large. Changing α after seeing the data is not acceptable.',
  ],
  [
    'At α = .05 a test gives p = .004. What is the conclusion?',
    [
      'Reject H0; the difference is statistically significant',
      'Fail to reject H0',
      'The result proves the alternative beyond doubt',
      'The sample must be biased',
    ],
    0,
    'p is well below .05, so reject H0. Statistical significance is evidence, not proof.',
  ],
  [
    'In an independent-samples output, Levene’s test gives p = .02. Which row do you read?',
    [
      'Equal variances assumed',
      'Equal variances not assumed',
      'The paired-samples row',
      'Neither; the t-test is invalid',
    ],
    1,
    'Levene p < .05 means the variances differ significantly, so use the "equal variances not assumed" row.',
  ],
  [
    'A directional hypothesis predicts group A scores higher. SPSS shows a two-tailed p = .08, and A’s mean is indeed higher. At α = .05, what do you conclude?',
    [
      'Fail to reject H0, because .08 > .05',
      'Reject H0, because the one-tailed p is .04',
      'Reject H0, because .08 is close to .05',
      'The test must be rerun as a paired test',
    ],
    1,
    'For a directional hypothesis with means in the predicted direction, the one-tailed p is half the two-tailed p: .08 / 2 = .04 < .05.',
  ],
  [
    'An independent-samples t-test (equal variances) compares groups of 18 and 22 people. What are the degrees of freedom?',
    ['40', '39', '38', '20'],
    2,
    'df = n1 + n2 − 2 = 18 + 22 − 2 = 38.',
  ],
  [
    'Excel reports t Stat = 1.85 and t Critical two-tail = 2.02. What is the decision?',
    [
      'Reject H0',
      'Fail to reject H0',
      'Accept the alternative hypothesis',
      'Use the one-sample row instead',
    ],
    1,
    't Stat is smaller than t Critical, so the result is not significant and H0 is not rejected.',
  ],
  [
    'Which change, other things equal, makes a significant p-value more likely?',
    [
      'A larger standard deviation in the population',
      'A smaller difference between the means',
      'Less variation in the population',
      'A smaller sample',
    ],
    2,
    'Less population variability means less room for sampling error, which lowers p. Larger samples and larger differences also lower p.',
  ],
  [
    'Two studies use the same sample size and variability, but study B finds a much smaller difference between means. Compared with study A, study B’s p-value is likely to be:',
    ['Smaller', 'Larger', 'The same', 'Exactly zero'],
    1,
    'A smaller difference is more easily explained by sampling error, so the p-value is larger.',
  ],
  [
    'A study with n = 40 reports r = .22, p = .17. Is the correlation statistically significant at .05?',
    [
      'Yes, because r is positive',
      'Yes, because n is over 30',
      'No, because p > .05',
      'Cannot be judged without the mean',
    ],
    2,
    'p = .17 is above .05, so r is not significantly different from zero.',
  ],
  [
    'Which of these is a descriptive statistic rather than a test statistic?',
    ['t', 'F ratio', 'Chi-square', 'Standard deviation'],
    3,
    'The standard deviation describes the spread of a sample. t, F, and chi-square are used to test hypotheses.',
  ],
  [
    'For a paired t-test, what must be approximately normally distributed?',
    [
      'The differences between the paired measurements',
      'The sample size',
      'The independent variable',
      'The p-values',
    ],
    0,
    'A paired t-test works on the per-pair differences, so those differences should be roughly normal.',
  ],
  [
    'A paper reports "t = 3.12, df = 58, p < .01". Which part tells a typical reader whether the result is significant?',
    ['t = 3.12', 'df = 58', 'p < .01', 'The order of the numbers'],
    2,
    't and df mean little to most readers. The p-value shows whether the result is statistically significant.',
  ],
  [
    'After a test gives p = .31, which wording is correct?',
    [
      'The data prove there is no difference',
      'H0 is accepted as true',
      'The data do not give sufficient evidence to reject H0',
      'The alternative hypothesis is supported',
    ],
    2,
    'You fail to reject H0; you never prove it.',
  ],
  [
    'A head teacher predicts FEWER late arrivals after a breakfast programme, comparing the same pupils before and after. Which setup fits?',
    [
      'Independent t-test, two-tailed p',
      'Paired t-test, one-tailed p',
      'Paired t-test, two-tailed p',
      'One-sample t-test, two-tailed p',
    ],
    1,
    'Same pupils measured twice → paired. "Fewer" states a direction → one-tailed p.',
  ],
  [
    'A researcher wants to run a t-test where the dependent variable is whether each student passed (yes/no). What is the problem?',
    [
      'The sample is too large',
      'There is no problem',
      'The independent variable is missing',
      'A t-test needs an interval or ratio dependent variable',
    ],
    3,
    'Pass/fail is nominal. A t-test compares means, which requires a numeric interval or ratio outcome.',
  ],
])

const design = build('sm-exam-design', [
  [
    'Which research question is the most focused and answerable?',
    [
      'How does technology affect people?',
      'Is social media good or bad?',
      'Does a dark-mode interface reduce self-reported eye strain among night-shift nurses?',
      'What is the future of computing?',
    ],
    2,
    'It names the intervention, the outcome, and the population, so it tells you what evidence to collect.',
  ],
  [
    'A team wants to know whether a redesigned checkout reduces purchase time. Which approach most directly answers this?',
    [
      'Open-ended interviews about shopping habits',
      'Compare measured completion times between the old and new checkout',
      'Read online reviews of the shop',
      'Ask developers which design they prefer',
    ],
    1,
    'The question asks about a measurable outcome, so a quantitative comparison of times fits best.',
  ],
  [
    'A study needs both usage statistics and an explanation of why users abandon a feature. Which design fits?',
    [
      'Purely quantitative',
      'Purely qualitative',
      'Mixed methods',
      'No empirical method is needed',
    ],
    2,
    'Mixed methods combine numbers (what happens) with qualitative data (why it happens).',
  ],
  [
    'Before audio-recording interviews with students, what must the researchers obtain?',
    [
      'Informed consent from each participant',
      'A statistically significant result',
      'Permission from the students’ friends',
      'Nothing, as long as names are removed later',
    ],
    0,
    'Participants must understand the purpose, the recording, and their right to withdraw, and agree before data are collected.',
  ],
  [
    'A master’s student plans to survey every smartphone user in the world in one semester. Which part of research design is the main problem?',
    ['Ethics', 'Feasibility', 'Measurement level', 'Hypothesis direction'],
    1,
    'The question must be answerable with evidence the researcher can realistically collect. This scope is not feasible.',
  ],
])

export const scientificExamBank: Record<string, Question[]> = {
  'sm-sampling-measurement': sampling,
  'sm-central-tendency': central,
  'sm-t-test': tTest,
  'sm-research-design': design,
}
