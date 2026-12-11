# 系统模拟 · 5题

初轮有效平均：71.4（新截图不是旧评分依据）

**第二轮完整截图平均分：78.2**

[返回总览](README.md)

## E091 · 初轮 65 · 复评 71

第二轮评语：All three area labels are correct: 12, 1, and 64. The rectangle looks unchanged across states, but the exact area labels satisfy the brief’s alternative requirement.

第二轮改进建议：Show width and height to scale in each state, or add a small multiplication equation beside each area label.

Rectangular area: Width and height vary independently 1 to 8 integers; area = width × height. Bind geometry or exact area labels.

初轮批评：Area values and dimensions are correct at initial, minimum, and maximum states. The clean typographic treatment is readable, though the unscaled rectangle does not visually encode the changing dimensions.

改进建议：Scale the rectangle proportionally or add a unit grid, while keeping exact width, height, and area labels.

**initial**
![E091-initial.png](screenshots/E091-initial.png)

**min**
![E091-min.png](screenshots/E091-min.png)

**max**
![E091-max.png](screenshots/E091-max.png)


## E092 · 初轮 68 · 复评 81

第二轮评语：Contribution, months, and totals agree in all three states, including 0 × 1 = 0 and 100 × 12 = 1,200. The circular graphic and large total make the relationship easy to read.

第二轮改进建议：Consider adding a compact multiplication equation so the total’s relationship to both inputs is explicit.

Savings scenario: Illustrative simple savings, monthly contribution 0–100 in increments of 10, months 1–12, no interest; total=contribution×months.

初轮批评：The displayed totals match contribution × months: 300, 0, and 1,200. The donut-like ring is visually strong but does not represent the savings relationship, and the zero contribution state can read oddly as a full ring.

改进建议：Use a contribution-by-month visual, such as a stack of monthly deposits or a scaled progress shape, and keep the computed total prominent.

**initial**
![E092-initial.png](screenshots/E092-initial.png)

**min**
![E092-min.png](screenshots/E092-min.png)

**max**
![E092-max.png](screenshots/E092-max.png)


## E093 · 初轮 64 · 复评 80

第二轮评语：The displayed distances correctly match 20 m/s multiplied by 0, 5, and 10 seconds. The number line remains visually unchanged, but the numeric response is clear as allowed by the brief.

第二轮改进建议：Add a position marker that moves along the track with time, while keeping the distance value prominent.

Travel model: Hypothetical fixed speed 20 m/s, time 0–10 s in integers; distance=speed×time. Show moving position or clear numeric response.

初轮批评：Distance values are correct at 0, 5, and 10 seconds for 20 m/s. The timeline appears identical in all frames and does not show position changing, leaving the numeric response to carry the explanation.

改进建议：Mark the object’s position along the track at 0, 100, and 200 m, or visibly scale a traveled segment with time.

**initial**
![E093-initial.png](screenshots/E093-initial.png)

**min**
![E093-min.png](screenshots/E093-min.png)

**max**
![E093-max.png](screenshots/E093-max.png)


## E094 · 初轮 77 · 复评 85

第二轮评语：Flour and water amounts scale correctly for 1, 2, and 5 batches. The distinct container shapes and large quantities make the recipe inputs quick to compare.

第二轮改进建议：Add a small per-batch reference (100 g flour, 50 g water) to make the scaling rule visible in every state.

Scaling recipe: Fictional recipe requires 100 g flour and 50 g water per batch. Adjust batches integer 1–5; amounts scale linearly.

初轮批评：All flour and water amounts match the specified 100 g and 50 g per batch across 1, 2, and 5 batches. The ingredient vessels and dark palette give the recipe a more subject-specific feel than a generic chart.

改进建议：Add a clear visual cue that vessel fill or size tracks the changing amount, and distinguish the flour and water labels more explicitly.

**initial**
![E094-initial.png](screenshots/E094-initial.png)

**min**
![E094-min.png](screenshots/E094-min.png)

**max**
![E094-max.png](screenshots/E094-max.png)


## E095 · 初轮 83 · 复评 74

第二轮评语：The token counts are consistent in the shown states, but the required invariant total of 30 is never stated. The initial state implies 30 from 15 + 15, while the endpoint labels show 0 and 30 without explicitly confirming the total.

第二轮改进建议：Display “Total: 30 tokens” in all three states and show source + destination = 30 alongside the exact counts.

Conservation: Hypothetical 30 tokens, transfer integer 0–30 from source to destination. Show both exact values and invariant total at every state.

初轮批评：The initial split is 15/15, the minimum-transfer state is 0/30, and the maximum is 30/0; the invariant total is stated throughout and token counts visibly agree.

改进建议：Show a directional transfer cue or intermediate state so the visual sequence communicates how tokens move between groups.

**initial**
![E095-initial.png](screenshots/E095-initial.png)

**min**
![E095-min.png](screenshots/E095-min.png)

**max**
![E095-max.png](screenshots/E095-max.png)

