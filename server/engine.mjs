import { db } from './db.mjs';
import crypto from 'node:crypto';

export function computeAssessmentResult(submissionId) {
  const submission = db.prepare('SELECT * FROM assessment_submissions WHERE id = ?').get(submissionId);
  if (!submission) throw new Error('Submission not found');

  const sections = db.prepare('SELECT * FROM assessment_sections WHERE is_active = 1 ORDER BY sort_order ASC').all();
  const answers = db.prepare(`
    SELECT a.*, q.section_id, q.question_text, q.question_type, q.weight as q_weight, q.numeric_min, q.numeric_max, s.slug as section_slug, s.title as section_title
    FROM assessment_answers a
    JOIN assessment_questions q ON q.id = a.question_id
    JOIN assessment_sections s ON s.id = q.section_id
    WHERE a.submission_id = ?
  `).all(submissionId);

  const sectionTotals = {};
  for (const sec of sections) {
    sectionTotals[sec.id] = {
      section_id: sec.id,
      slug: sec.slug,
      title: sec.title,
      weight: sec.weight,
      earned: 0,
      possible: 0,
      answered_count: 0,
    };
  }

  for (const ans of answers) {
    const bucket = sectionTotals[ans.section_id];
    if (!bucket) continue;
    const w = Number(ans.q_weight) || 1;
    bucket.earned += (Number(ans.score_awarded) || 0) * w;
    bucket.possible += (Number(ans.max_score) || 10) * w;
    bucket.answered_count += 1;
  }

  const sectionScores = [];
  let weightedSum = 0;
  let activeWeightSum = 0;

  for (const sec of sections) {
    const bucket = sectionTotals[sec.id];
    const pct = bucket.possible > 0 ? Math.round((bucket.earned / bucket.possible) * 100) : 0;
    const status = pct >= 75 ? 'strong' : pct >= 50 ? 'developing' : 'critical';
    sectionScores.push({
      section_id: sec.id,
      slug: sec.slug,
      title: sec.title,
      weight: sec.weight,
      score: pct,
      answered_count: bucket.answered_count,
      status,
    });
    if (bucket.answered_count > 0) {
      weightedSum += pct * sec.weight;
      activeWeightSum += sec.weight;
    }
  }

  const overallScore = activeWeightSum > 0 ? Math.round(weightedSum / activeWeightSum) : 0;

  // Match version-controlled scoring rule
  const bandRule = db.prepare(`
    SELECT * FROM scoring_rules
    WHERE is_active = 1 AND min_score <= ? AND max_score >= ?
    ORDER BY min_score DESC LIMIT 1
  `).get(overallScore, overallScore);

  const bandLabel = bandRule ? bandRule.band_label : (overallScore >= 75 ? 'Growth Ready' : overallScore >= 50 ? 'Developing' : 'Needs Immediate Attention');
  const scoringVersion = bandRule ? bandRule.version : 'v1.0';

  const sortedAsc = [...sectionScores].filter(s => s.answered_count > 0).sort((a, b) => a.score - b.score);
  const sortedDesc = [...sectionScores].filter(s => s.answered_count > 0).sort((a, b) => b.score - a.score);

  const strengths = sortedDesc
    .filter(s => s.score >= 65)
    .slice(0, 4)
    .map(s => ({
      dimension: s.title,
      score: s.score,
      note: `${s.title} scored ${s.score}/100 based on your self-reported responses, indicating a relatively structured foundation.`,
    }));

  if (strengths.length === 0 && sortedDesc.length > 0) {
    strengths.push({
      dimension: sortedDesc[0].title,
      score: sortedDesc[0].score,
      note: `${sortedDesc[0].title} is currently your highest-scoring area (${sortedDesc[0].score}/100) and can serve as a starting anchor.`,
    });
  }

  const weaknesses = sortedAsc
    .filter(s => s.score < 65)
    .slice(0, 4)
    .map(s => ({
      dimension: s.title,
      score: s.score,
      note: `${s.title} scored ${s.score}/100, suggesting inconsistent processes or manual bottlenecks that warrant focused improvement.`,
    }));

  const operationalGaps = sortedAsc
    .filter(s => s.score < 55)
    .map(s => ({
      dimension: s.title,
      score: s.score,
      gap: `Self-reported maturity gap in ${s.title} (${s.score}/100). Addressing this can reduce friction and improve operational visibility.`,
      urgency: s.score < 40 ? 'high' : 'medium',
    }));

  const highPriorities = sortedAsc.slice(0, 3).map((s, idx) => ({
    rank: idx + 1,
    dimension: s.title,
    score: s.score,
    focus: `Prioritize standardizing ${s.title.toLowerCase()} workflows and tracking core metrics over the next 30–60 days.`,
  }));

  const opportunities = sortedDesc.slice(0, 2).concat(sortedAsc.slice(0, 2)).map(s => ({
    dimension: s.title,
    opportunity: s.score >= 70
      ? `Scale your existing strength in ${s.title.toLowerCase()} into a repeatable advantage across teams or branches.`
      : `Targeted digitization and clearer SOPs in ${s.title.toLowerCase()} offer strong potential for efficiency gains.`,
  }));

  const resultId = `res-${crypto.randomUUID()}`;
  const existing = db.prepare('SELECT id FROM assessment_results WHERE submission_id = ?').get(submissionId);
  if (existing) {
    db.prepare(`
      UPDATE assessment_results
      SET overall_score = ?, band_label = ?, section_scores_json = ?, strengths_json = ?, weaknesses_json = ?,
          gaps_json = ?, priorities_json = ?, opportunities_json = ?, scoring_version = ?, created_at = datetime('now')
      WHERE submission_id = ?
    `).run(
      overallScore,
      bandLabel,
      JSON.stringify(sectionScores),
      JSON.stringify(strengths),
      JSON.stringify(weaknesses),
      JSON.stringify(operationalGaps),
      JSON.stringify(highPriorities),
      JSON.stringify(opportunities),
      scoringVersion,
      submissionId
    );
  } else {
    db.prepare(`
      INSERT INTO assessment_results
      (id, submission_id, user_id, overall_score, band_label, section_scores_json, strengths_json, weaknesses_json, gaps_json, priorities_json, opportunities_json, scoring_version)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      resultId,
      submissionId,
      submission.user_id,
      overallScore,
      bandLabel,
      JSON.stringify(sectionScores),
      JSON.stringify(strengths),
      JSON.stringify(weaknesses),
      JSON.stringify(operationalGaps),
      JSON.stringify(highPriorities),
      JSON.stringify(opportunities),
      scoringVersion
    );
  }

  const finalResult = db.prepare('SELECT * FROM assessment_results WHERE submission_id = ?').get(submissionId);

  // Run rule-based recommendation engine (traceable to assessment answers & approved rules)
  generateRecommendations(finalResult, submission, sectionScores, answers);

  return finalResult;
}

function generateRecommendations(resultRow, submission, sectionScores, answers) {
  db.prepare('DELETE FROM business_recommendations WHERE submission_id = ?').run(submission.id);

  const category = submission.category_id
    ? db.prepare('SELECT * FROM business_categories WHERE id = ?').get(submission.category_id)
    : null;
  const categorySlug = category ? category.slug : null;

  const scoreBySlug = {};
  for (const s of sectionScores) {
    scoreBySlug[s.slug] = s;
  }

  const rules = db.prepare('SELECT * FROM recommendation_rules WHERE is_active = 1').all();
  const matchedTitles = new Set();
  const insertStmt = db.prepare(`
    INSERT INTO business_recommendations
    (id, result_id, submission_id, user_id, rule_id, recommendation_type, title, rationale, action_step, priority, evidence_json, recommended_product_slug, recommended_plan_slug, timeline_phase)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const createdTasks = [];

  for (const rule of rules) {
    // Check category scoping if specified
    if (rule.category_slug && rule.category_slug !== categorySlug) continue;

    let triggered = false;
    let evidence = { rule_name: rule.name, category: category?.name || 'All Industries' };

    if (rule.section_slug && scoreBySlug[rule.section_slug] && scoreBySlug[rule.section_slug].answered_count > 0) {
      const secScore = scoreBySlug[rule.section_slug].score;
      const target = Number(rule.trigger_value);
      if (rule.trigger_operator === 'lt' && secScore < target) triggered = true;
      if (rule.trigger_operator === 'lte' && secScore <= target) triggered = true;
      if (rule.trigger_operator === 'eq' && secScore === target) triggered = true;
      if (triggered) {
        const relevantAnswers = answers
          .filter(a => a.section_slug === rule.section_slug && Number(a.score_awarded) < Number(a.max_score) * 0.7)
          .slice(0, 2)
          .map(a => ({ question: a.question_text, answer: a.answer_value, score: `${a.score_awarded}/${a.max_score}` }));
        evidence = {
          ...evidence,
          section: scoreBySlug[rule.section_slug].title,
          section_score: `${secScore}/100`,
          threshold: `< ${target}`,
          contributing_answers: relevantAnswers,
        };
      }
    }

    if (triggered && !matchedTitles.has(rule.title)) {
      matchedTitles.add(rule.title);
      const recId = `rec-${crypto.randomUUID()}`;
      insertStmt.run(
        recId,
        resultRow.id,
        submission.id,
        submission.user_id,
        rule.id,
        rule.recommendation_type,
        rule.title,
        rule.rationale,
        rule.action_step,
        rule.priority,
        JSON.stringify(evidence),
        rule.recommended_product_slug || null,
        rule.recommended_plan_slug || null,
        rule.timeline_phase || '30_days'
      );
      createdTasks.push({
        phase: rule.timeline_phase || '30_days',
        title: rule.title,
        description: rule.action_step,
        category: rule.section_slug ? (scoreBySlug[rule.section_slug]?.title || 'Operations') : 'Growth',
        priority: rule.priority,
      });
    }
  }

  // Ensure at least one foundational consulting recommendation if score is high
  if (createdTasks.length === 0) {
    insertStmt.run(
      `rec-${crypto.randomUUID()}`,
      resultRow.id,
      submission.id,
      submission.user_id,
      null,
      'consulting',
      'Quarterly Growth & KPI Review',
      'Your self-reported scores reflect solid baseline discipline. A periodic review can help protect margins and plan sustainable expansion.',
      'Schedule a 90-day strategy review to benchmark branch performance and identify automation upgrades.',
      'medium',
      JSON.stringify({ overall_score: `${resultRow.overall_score}/100`, note: 'Baseline optimization rule' }),
      'custom-software',
      'business-growth',
      '60_days'
    );
    createdTasks.push({
      phase: '60_days',
      title: 'Conduct Quarterly Growth & KPI Review',
      description: 'Review department metrics and prioritize next-quarter expansion initiatives.',
      category: 'Business Strategy',
      priority: 'medium',
    });
  }

  // Create or refresh growth roadmap for this submission
  const existingRoadmap = db.prepare('SELECT id FROM growth_roadmaps WHERE submission_id = ?').get(submission.id);
  const roadmapId = existingRoadmap ? existingRoadmap.id : `rm-${crypto.randomUUID()}`;
  if (!existingRoadmap) {
    db.prepare(`
      INSERT INTO growth_roadmaps (id, user_id, submission_id, title, summary, status)
      VALUES (?, ?, ?, ?, ?, 'active')
    `).run(
      roadmapId,
      submission.user_id,
      submission.id,
      '30 / 60 / 90-Day Business Improvement Roadmap',
      `Action plan generated from your self-reported assessment (Score: ${resultRow.overall_score}/100).`
    );

    const taskStmt = db.prepare(`
      INSERT INTO roadmap_tasks (id, roadmap_id, user_id, phase, title, description, category, priority, status, due_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'todo', ?)
    `);

    const now = Date.now();
    for (const t of createdTasks.slice(0, 12)) {
      const days = t.phase === '30_days' ? 30 : t.phase === '60_days' ? 60 : 90;
      const dueDate = new Date(now + days * 86400000).toISOString().slice(0, 10);
      taskStmt.run(`tsk-${crypto.randomUUID()}`, roadmapId, submission.user_id, t.phase, t.title, t.description, t.category, t.priority, dueDate);
    }
  }
}

export function scoreAnswerValue(question, rawAnswer) {
  const answerStr = String(rawAnswer ?? '').trim();
  if (question.question_type === 'multiple_choice' || question.question_type === 'yes_no') {
    const opt = db.prepare('SELECT score FROM assessment_options WHERE question_id = ? AND value = ?').get(question.id, answerStr);
    const maxOpt = db.prepare('SELECT MAX(score) as max_s FROM assessment_options WHERE question_id = ?').get(question.id);
    const maxScore = maxOpt?.max_s > 0 ? Number(maxOpt.max_s) : 10;
    return { scoreAwarded: opt ? Number(opt.score) : 0, maxScore };
  }
  if (question.question_type === 'rating_scale') {
    const val = Math.max(1, Math.min(5, Number(answerStr) || 1));
    return { scoreAwarded: val * 2, maxScore: 10 };
  }
  if (question.question_type === 'numeric') {
    const num = Number(answerStr) || 0;
    const min = question.numeric_min != null ? Number(question.numeric_min) : 0;
    const max = question.numeric_max != null ? Number(question.numeric_max) : 100;
    if (max <= min) return { scoreAwarded: 5, maxScore: 10 };
    const normalized = Math.max(0, Math.min(1, (num - min) / (max - min)));
    return { scoreAwarded: Math.round(normalized * 10 * 10) / 10, maxScore: 10 };
  }
  return { scoreAwarded: 0, maxScore: 10 };
}
