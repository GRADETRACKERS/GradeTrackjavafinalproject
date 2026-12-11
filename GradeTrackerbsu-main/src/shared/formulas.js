// The "How grades are calculated" box. Shown on the Add Course page and the GPA page.
(function () {
  function formulas() {
    return '<details class="card formulas"><summary>How grades are calculated <span class="muted">(tap to show)</span></summary><ol>' +
      '<li><b>Category total</b> (the entries of one category are added together first, for example Quiz 1 + Quiz 2)<br><code>total score = sum of the scores · total perfect score = sum of the perfect scores</code></li>' +
      '<li><b>Category grade</b> (worked out from the category total)<br><code>category grade = ((total score ÷ total perfect score) × 62.5) + 37.5</code><br><span class=\"muted\">No score gives 37.5, a perfect score gives 100.</span></li>' +
      '<li><b>Initial grade</b> (the weight is applied once to each category total)<br><code>initial grade = sum of (category grade × category weight ÷ 100)</code></li>' +
      '<li><b>Final grade</b><br><code>final grade = (initial grade × 0.625) + 37.5</code></li>' +
      '<li><b>College grade</b> (from the final grade)<br><code>99 → 1.00 · 96 → 1.25 · 93 → 1.50 · 90 → 1.75 · 87 → 2.00 · 84 → 2.25 · 81 → 2.50 · 78 → 2.75 · 75 → 3.00 · below 75 → 5.00</code></li>' +
      '<li><b>GPA</b><br><code>GPA = average of the college grades of the completed courses</code><br><span class="muted">A course is completed when its weights add up to 100%. Until then the grades are shown as they stand so far.</span></li>' +
      '<li><b>Average needed on the remaining work</b><br><code>initial needed = (grade needed for the target − 37.5) ÷ 0.625</code><br><code>needed = (initial needed − initial total so far) ÷ remaining weight × 100</code></li></ol></details>';
  }
  GT.formulas = formulas;
})();
