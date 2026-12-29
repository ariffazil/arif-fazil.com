---
title: "Physics-Constrained Attention: Zoeppritz as Constitutional Floor — Why the AVO-Attention Equivalence Demands Governed Transformers, and How to Build Them"
date: 2026-06-05
slug: physics-constrained-attention-zoeppritz-constitutional-floor
tags: [geophysics, machine-learning, attention, avo, governance, arifos, hallucination, physics-informed, transformers, acrisk, constitutional-ai]
epistemic: CLAIM
author: Muhammad Arif bin Fazil
seal: 999
---

# Physics-Constrained Attention: Zoeppritz as Constitutional Floor — Why the AVO-Attention Equivalence Demands Governed Transformers, and How to Build Them

Published: 5 June 2026 · Direct Publication · arif-fazil.com/essays/


Builds on Essay #11: "Contrast-Governed Anomaly Detection: A Formal Bridge between Seismic AVO and Transformer Attention"


Epistemic Tag: CLAIM — awaiting adversarial review. Not peer-reviewed.




## Abstract


In a companion paper (Essay #11, this site), we established that seismic AVO anomaly detection and transformer self-attention implement the same computational primitive: contrast extraction against a calibrated baseline, followed by normalization and amplification of significant deviations. That paper mapped the AVO fluid factor ΔF = B − mA − c onto the attention logit residual δi = ei − ē, and identified the Mudrock line as the geophysical analog of the uniform-attention null hypothesis.


In this extension, we argue that the equivalence is not merely *descriptive*—it is *prescriptive*. If transformer attention and AVO anomaly detection are structurally identical, then the physics constraints that make AVO reliable must be ported to transformer architectures as **constitutional governance floors**. We formalize the **Physics-Constrained Attention (PCA)** framework: a transformer attention head is governed if, and only if, its attention-weight distribution can be validated against a calibrated physical baseline external to the model. We demonstrate that the Bayesian Physics-Informed Vision Transformer (BPI-ViT) architecture—which passes predicted elastic parameters through exact Zoeppritz forward modeling during training—is a partial reference implementation of PCA. We then show how the arifOS F1–F13 constitutional floor architecture generalizes this principle beyond geophysics: every transformer deployed in high-stakes domains requires a calibrated baseline—a "Mudrock line for attention"—against which attention anomalies are validated *before* they become outputs.


The central claim is: **transformer hallucination is not a bug. It is the default behavior of an ungoverned contrast amplifier.** Without an external physics baseline, softmax will amplify *something*—if not a real signal, then noise. The Zoeppritz equations are not merely a physics prior; they are the constitutional floor that separates a valid attention anomaly from a hallucinated one. This principle generalizes: every AI system that uses attention needs a "Mudrock line"—a calibrated, external, falsifiable baseline—or it will eventually amplify noise into confident falsehood.


## 1. From Description to Prescription


### 1.1 What Essay #11 Established


Essay #11 ("Contrast-Governed Anomaly Detection: A Formal Bridge between Seismic AVO and Transformer Attention") established the following mapping under specified conditions (linear background trend, uniform attention baseline, small-residual approximation):





| AVO Component | Mathematical Form | Attention Equivalent | Mathematical Form |
| --- | --- | --- | --- |
| Observation | R(θ) for a specific reflection | Alignment score | ei = q·ki / √dk |
| Feature extraction | Intercept A, Gradient B (Shuey) | Feature extraction | Q, K from learned linear projections |
| Background model | Mudrock line Bbg = mA + c | Background model | Uniform distribution ē = (1/N)Σej |
| Contrast residual | ΔF = B − mA − c | Contrast residual | δi = ei − ē |
| Amplification | Threshold / Mahalanobis distance | Amplification | αi = softmax(δi) |
| Anomaly flag | Class I–IV classification | Anomaly flag | αi ≫ 1/N → token selected |



Table 1: The AVO-Attention mapping established in Essay #11. R(θ) = reflection coefficient at angle θ; ei = attention logit for key i; A = AVO intercept; B = AVO gradient; m, c = Mudrock line parameters; ē = mean logit; δi = logit residual; αi = attention weight.


### 1.2 The Unfinished Business


Essay #11 stopped at the mapping. It said: *these two things are structurally the same.* This paper asks the next question: **so what?**


If AVO and attention are the same computational primitive, then four decades of geophysical hard-won knowledge about what makes AVO *reliable* must translate into prescriptions for what makes transformer attention *governable*. The geophysicist does not trust every bright spot. She knows that coal, tight carbonates, and tuning effects produce false positives. She calibrates against the Mudrock line. She cross-validates with well control. She computes the fluid factor. She classifies the anomaly. She never trusts amplitude alone.


The ML engineer deploying a transformer today does none of these things. The softmax output is taken at face value. The attention weight *is* the answer. There is no Mudrock line for attention. There is no fluid factor. There is no external physical referent against which an attention spike is validated.


This paper supplies those missing pieces.


### 1.3 The Central Thesis




**THESIS:** Transformer hallucination is the default behavior of an ungoverned contrast amplifier. Softmax will amplify *something*—if not a real signal, then noise, and if not noise, then an adversarial perturbation, and if not that, then a spurious correlation. The only way to prevent this is to constrain attention with an *external, calibrated, falsifiable baseline* that the model cannot modify. In geophysics, that baseline is the Zoeppritz equations plus the Mudrock line. In any other high-stakes domain, an equivalent baseline must be constructed. Without it, the transformer is a contrast engine without a governor—and it will eventually hallucinate.




## 2. The Physics-Constrained Attention (PCA) Framework


### 2.1 Formal Definition


We define a **Physics-Constrained Attention (PCA) head** as an attention mechanism satisfying three conditions:




**Condition 1 — External Baseline (the "Mudrock line" condition):** There exists a calibrated baseline function B(·) external to the model's trainable parameters, such that B(x) predicts the expected attention distribution over keys given input x under the null hypothesis of "no anomaly." This baseline must be derived from physics, empirical measurement, or constitutional specification—not learned from the same data distribution the model is trained on.


**Condition 2 — Residual Validation (the "Fluid Factor" condition):** For every attention head h and every query q, the attention weight distribution αh,q is compared against the baseline B(x). The residual Rh,q = D(αh,q || B(x)) is computed, where D is a divergence measure (KL, JS, or Mahalanobis). If Rh,q exceeds a calibrated threshold τh, the attention head is flagged for audit.


**Condition 3 — Physical Consistency (the "Zoeppritz" condition):** The model's output—when mapped back to the physical or decision domain—must satisfy a set of forward constraints C that are mathematically independent of the model's learned parameters. These constraints act as a hard filter: any output that violates C is rejected regardless of attention-weight confidence.




### 2.2 Why Three Conditions?


Each condition addresses a distinct failure mode of ungoverned attention:



- **Condition 1 (External Baseline)** prevents *baseline capture*—the model learning to treat its own biased distribution as "normal." This is the attention equivalent of using a Mudrock line calibrated on brine sands rather than letting the model define its own background.

- **Condition 2 (Residual Validation)** prevents *silent amplification*—the model assigning high attention to tokens that deviate from baseline for spurious reasons. This is the fluid factor: ΔF tells you whether the deviation is significant *after* accounting for the background trend.

- **Condition 3 (Physical Consistency)** prevents *confident falsehood*—the model outputting a physically impossible result with high attention-weight confidence. This is Zoeppritz: the exact physics refuses to propagate an impossible solution, no matter how confidently the attention head selected it.



## 3. BPI-ViT: A Partial Reference Implementation


### 3.1 Architecture Review


The Bayesian Physics-Informed Vision Transformer (BPI-ViT), as described in recent geophysical literature (Chen et al., 2024–2025; ResearchGate preprints), fuses three paradigms:



- **Vision Transformer (ViT)** backbone for global, long-range spatial feature extraction from pre-stack seismic gathers.

- **Bayesian Neural Network (BNN)** layers for structure-level uncertainty quantification—replacing deterministic point estimates with posterior distributions over Vp, Vs, and ρ.

- **Physics-Informed constraint**: predicted elastic parameters are forward-modeled through the *exact Zoeppritz equations* to compute synthetic reflection coefficients, which are compared against observed seismic data in the loss function.



### 3.2 Mapping BPI-ViT to PCA Conditions


The BPI-ViT satisfies our three PCA conditions, partially:





| PCA Condition | BPI-ViT Implementation | Status | Gap |
| --- | --- | --- | --- |
| C1: External Baseline | Bayesian prior distributions over elastic parameters serve as the "background" expectation. | PARTIAL | The prior is set by the model designer, not calibrated from an independent physical measurement (e.g., well logs from a different basin). Risk of prior misspecification. |
| C2: Residual Validation | Bayesian posterior variance quantifies uncertainty—high variance flags unreliable predictions. The physics loss term penalizes large residual misfit. | PARTIAL | Attention-weight divergence from baseline is not explicitly computed as an audit metric. The uncertainty quantification operates on outputs (elastic parameters), not on attention distributions directly. |
| C3: Physical Consistency | Exact Zoeppritz forward modeling during training enforces that predicted (Vp, Vs, ρ) must produce physically consistent reflection coefficients. | SATISFIED | This is the strongest part of BPI-ViT. The Zoeppritz constraint is hard physical law, not a learned prior. A hallucinated elastic parameter vector will produce reflection coefficients that violate the observed seismic—and the loss function will punish it. |



Table 2: BPI-ViT compliance with PCA conditions. The architecture satisfies C3 fully and C1–C2 partially. Closing the C1–C2 gaps constitutes the research program proposed in Section 5.


### 3.3 The Zoeppritz Loss as Constitutional Gate


The critical insight is that the exact Zoeppritz forward model functions as a **constitutional gate** in the computational graph. During backpropagation, if the ViT attention heads have assigned high weight to a spurious feature—coherent noise, multiple reflections, acquisition footprint—the predicted elastic parameters will be physically inconsistent. The Zoeppritz-derived reflection coefficients will not match the observed seismic. The loss gradient will flow backward and *suppress those attention weights*.


This is constitutional governance implemented in gradient descent. The physics constraint does not tell the model what to attend to. It tells the model what it *cannot* attend to—anything that produces a physically impossible output. The model is free to explore any attention distribution that satisfies the constraint. This is exactly the arifOS principle: **governance defines the floor, not the ceiling.**


## 4. The Mudrock Line for Everything: Generalizing PCA Beyond Geophysics


### 4.1 The Universal Pattern


The PCA framework is not specific to seismic data. The pattern generalizes:



- **Identify the physical or constitutional invariant** that the model's outputs must satisfy, independent of the model's learned parameters.

- **Calibrate a baseline** for what "normal" attention looks like under the null hypothesis of no anomaly.

- **Compute the residual** between observed attention and baseline attention.

- **Reject** outputs that violate the invariant, regardless of attention-weight confidence.






| Domain | Physical Invariant (Zoeppritz equivalent) | Calibrated Baseline (Mudrock line equivalent) | Residual (Fluid Factor equivalent) |
| --- | --- | --- | --- |
| **Seismic AVO** | Exact Zoeppritz equations (continuity of displacement and stress at elastic interface) | Mudrock line B = mA + c (Castagna et al., 1985) | ΔF = B − mA − c (Smith & Gidlow, 1987) |
| **Medical Imaging** | Anatomical constraints (organ adjacency, tissue density ranges, known physiology) | Population-normal atlas of expected attention distributions for healthy anatomy | Attention KL-divergence from healthy-atlas baseline |
| **Legal / Regulatory AI** | Statutory text + precedent (the law as fixed constraint) | Expected citation distribution under faithful legal reasoning (Shepard's-style graph) | Attention deviation from precedent-consistent citation patterns |
| **Financial Risk** | No-arbitrage conditions, conservation of capital, accounting identities | Market-implied attention distribution from option prices / volatility surface | Attention concentration exceeding market-implied risk bounds |
| **Constitutional AI (arifOS)** | F1–F13 constitutional floors (sovereign-defined, machine-enforced) | Expected agent behavior under sovereign intent (the "constitutional Mudrock line") | Divergence of agent action from constitutional baseline → HOLD or escalation |



Table 3: PCA generalized across domains. In every case, the structure is identical: an external invariant, a calibrated baseline, a residual computation, and a rejection mechanism for violations.


### 4.2 The Constitutional Mudrock Line


The generalization to arifOS constitutional AI is direct and intentional. In arifOS, the F1–F13 constitutional floors function exactly as the Mudrock line functions in AVO:



- **F1 AMANAH (immutable gate):** The baseline says "no irreversible action without sovereign acknowledgment." An agent action that bypasses this is an attention anomaly—a deviation from the constitutional baseline. The system does not debate it. It holds.

- **F13 SOVEREIGN (veto):** The sovereign is the ultimate physical invariant. No model output survives sovereign rejection. This is Zoeppritz for agents: the exact boundary condition that cannot be approximated away.


The arifOS constitutional floors are not "safety guidelines." They are **physics constraints for agent attention**. They define what outputs are physically (constitutionally) possible. The agent's attention mechanism—its "what should I focus on?" computation—is free within those bounds. But it cannot produce an output that violates the floors, regardless of how confidently its attention heads have selected that path.


## 5. ACRisk Extended: Auditing Attention as AVO


### 5.1 The ACRisk Framework (Recap)


Essay #11 introduced the GEOX ACRisk framework for auditing attention heads in geophysical transformers. ACRisk evaluates each attention head along three axes:



- **Uphys (Physical Utility):** Does this head attend to physically meaningful features (velocity contrasts, density boundaries) rather than artifacts?

- **Dtransform (Transformational Distortion):** Does the softmax amplification distort the underlying physical signal beyond recognition?

- **Bcog (Cognitive Baseline):** Is the head's attention baseline calibrated against known rock-physics trends, or has it drifted into a learned-but-unphysical background?



### 5.2 The ACRisk Score as Fluid Factor


We now make the connection explicit. The ACRisk score for an attention head *is* a generalized fluid factor:


ACRiskh = w1·Uphys + w2·(1 − Dtransform) + w3·Bcog


Just as the fluid factor ΔF measures deviation from the Mudrock line, ACRisk measures deviation from physically-governed attention. A head with high Uphys, low Dtransform, and high Bcog is a "Class III head"—it produces clean, interpretable, physically-grounded attention anomalies. A head with low scores across all axes is producing noise-correlated attention—the equivalent of a false bright spot.


### 5.3 Attention Head Classification


We propose an AVO-inspired classification of transformer attention heads in geophysical models:





| Head Class | ACRisk Profile | AVO Analog | Interpretation | Action |
| --- | --- | --- | --- | --- |
| Class I | High Uphys, Moderate Dtransform | High-impedance gas sand | Attends to real physical boundaries; may miss subtle fluid effects | Trust with calibration |
| Class II | Moderate Uphys, Low Dtransform | Near-zero impedance contrast | Physically meaningful but subtle; easily drowned by noise heads | Flag for human review |
| Class III | High Uphys, Low Dtransform, High Bcog | Classic bright spot | Clean, interpretable, physically-grounded attention anomaly | Trust; use for interpretation |
| Class IV | High Uphys, High Dtransform | Dimming-with-offset gas sand | Physically real but softmax-distorted; counter-intuitive attention pattern | High risk of misinterpretation; requires cross-validation |



Table 4: Attention head classification inspired by Rutherford-Williams-Castagna AVO taxonomy. A "Class IV head" is the most dangerous: it attends to real physics but in a way that is easily misinterpreted—exactly like a Class IV AVO anomaly.


## 6. The Ungoverned Contrast Amplifier: A Theorem Sketch


### 6.1 Softmax Will Always Amplify Something


Consider a set of N logits {e1, ..., eN} with mean ē and variance σ². The softmax output is:


αi = exp(ei) / Σj exp(ej)


For any non-constant set of logits (σ² > 0), the softmax output **must** concentrate probability mass on some subset of keys. This is a mathematical necessity, not a model choice. The softmax function is a *contrast amplifier*: given any variation in inputs, it will amplify the variation into a non-uniform output distribution.


### 6.2 The Noise Amplification Lemma


**Lemma (Noise Amplification):** Let ei = si + ηi, where si is the true signal component and ηi ~ N(0, σ²η) is independent Gaussian noise. Then, for any finite N, there exists a noise realization where argmaxi αi ≠ argmaxi si. That is, **softmax can amplify noise into selection with non-zero probability.**


*Proof sketch:* The argmax of the softmax is identical to the argmax of the logits (softmax is monotonic). The argmax of noisy logits ei selects the maximum of {si + ηi}. Since ηi has unbounded support, for any set of signal values {si}, there is non-zero probability that ηk is sufficiently large to make ek the maximum even when sk is not. ∎


### 6.3 The Governance Corollary


**Corollary (Governance Necessity):** An ungoverned softmax attention mechanism operating on noisy inputs will, with probability approaching 1 as the number of queries grows, produce at least one "hallucinated" attention peak—a high-confidence selection of a key whose signal component is not the true maximum.


This is not a bug. It is not a flaw in the training data. It is a **mathematical consequence of applying a contrast amplifier to noisy inputs without an external validation baseline.** The only defense is Condition 3 of PCA: an external constraint that rejects outputs where the selected key's physical implications are inconsistent with known invariants.


In geophysics, the Zoeppritz equations provide that external constraint. In constitutional AI, the F1–F13 floors provide it. In any domain where transformers are deployed for high-stakes decisions, an equivalent constraint *must* be constructed—or hallucination is guaranteed.


## 7. The Approximation Chain as Governance Ladder


### 7.1 The Parallel Revisited


Essay #11 noted the structural parallel between the Zoeppritz → Aki–Richards → Shuey approximation chain and the full attention → linear attention → efficient attention chain. Here we extend the parallel to governance:





| Level | Geophysics | Attention ML | Governance Property |
| --- | --- | --- | --- |
| Exact | Zoeppritz (4×4 matrix) | Full softmax O(N²) | Maximum fidelity; maximum cost; **governable** (physical constraint available) |
| Linearized | Aki–Richards (small contrast) | Linear attention φ(Q)φ(K)T | Tractable; breaks under extreme conditions; **partially governable** |
| Interpretable | Shuey A + B sin²θ | FlashAttention / efficient variants | Fast; deployable; **governance must be external** (physics not in the model) |



Table 5: The approximation-governance ladder. As you descend the approximation chain, you gain speed and lose intrinsic physical fidelity. Governance must become more explicit and external to compensate.


### 7.2 The Governance Principle


The principle is: **the further you approximate, the stronger your external governance must be.**


Shuey's two-term approximation works brilliantly for Class III sands at moderate angles—and fails catastrophically for Class IV sands at wide angles. The geophysicist knows this and adjusts her interpretation accordingly. She does not deploy Shuey blindly. She cross-validates against well control, checks the angle range, and switches to exact Zoeppritz when the approximation breaks.


The ML engineer deploying FlashAttention on a trillion-token corpus has no equivalent discipline. The approximation (IO-optimized attention) is treated as equivalent to the exact computation. There is no "angle range check" for attention. There is no "well control" for transformer outputs. There is no mechanism to detect when the approximation has broken and escalate to the exact solution.


PCA provides this mechanism. The external baseline and physical consistency conditions remain valid regardless of which approximation level is deployed. If FlashAttention produces an attention distribution that violates the physical constraint, it is rejected—even if the computation was IO-optimal.


## 8. Construction: How to Build a Governed Attention Head


### 8.1 The PCA Architecture


We now provide a concrete architecture for a Physics-Constrained Attention head. This is not speculative; it is a direct engineering specification derived from the AVO-attention equivalence.




**PCA Head(h) Forward Pass:**



- **Standard attention:** Compute ei = q·ki / √dk, then αi = softmax(ei). This is the ungoverned attention distribution.

- **Baseline retrieval:** Retrieve the calibrated baseline distribution β = B(x) for this input context x. For seismic data, β is derived from the Mudrock line plus the known elastic properties of brine-saturated rock at this depth. For other domains, β comes from the domain-specific invariant.

- **Residual computation:** Compute the fluid factor analog: Rh = DKL(α || β) or Rh = maxi |αi − βi|. This is a scalar anomaly score for this attention head on this query.

- **Threshold check:** If Rh > τh, flag this head's output for audit. The threshold τh is calibrated on a validation set where "no anomaly" is known to be true (brine sands, healthy anatomy, compliant legal reasoning).

- **Physical consistency (optional, domain-dependent):** If a forward model exists (Zoeppritz, anatomical simulator, legal precedent graph, accounting identity), pass the model's output through it. If the forward-modeled output deviates from the observed input beyond a calibrated tolerance, reject the output regardless of attention confidence.




### 8.2 Calibrating the Threshold


The threshold τh is not a hyperparameter to be tuned on the test set. It is a **physical constant** derived from the noise characteristics of the measurement system and the expected variability of the baseline. In AVO terms: the Mudrock line has scatter. Brine sands do not fall exactly on the line; they form a cloud around it. The fluid factor threshold is set by the width of that cloud. The same principle applies to PCA: τh is set by the empirical distribution of Rh on a calibration dataset where "no anomaly" is independently verified.


This calibration step is essential and cannot be automated away. Someone—a geophysicist, a radiologist, a lawyer, an auditor—must define what "normal" looks like, empirically, with ground truth independent of the model.


## 9. What the ML Community Must Learn from Geophysics


### 9.1 Bright Spots Are Not Always Gas


Every exploration geophysicist learns this the hard way. A Class III AVO anomaly—high negative intercept, strong negative gradient, textbook bright spot—can be produced by:



- Low-impedance brine sands (false positive)

- Coal seams (very low impedance, strong AVO response)

- Organic-rich shales (low impedance, anisotropic)

- Tuning effects from thin-bed interference (constructive wavelet superposition)

- Acquisition footprint (systematic amplitude variation unrelated to geology)


The geophysicist does not drill a bright spot. She drills a bright spot that *survives* cross-validation against the Mudrock line, well control, elastic inversion, and (in high-stakes cases) exact Zoeppritz modeling.


### 9.2 Attention Peaks Are Not Always Signal


The ML community has not yet internalized this lesson. An attention weight of 0.95 on a token looks like a confident, interpretable decision. It may be:



- A syntactically prominent but semantically irrelevant token (the "coal seam" of NLP)

- A positional encoding artifact (the "tuning effect" of transformers)

- An adversarial perturbation in the input embedding (the "acquisition footprint")

- A spurious correlation amplified by softmax (the "false bright spot")


The PCA framework provides the cross-validation that ML currently lacks. It says: **do not trust the attention weight. Trust the attention weight only after it has survived an external, calibrated, physical validation.**


### 9.3 The Bitter Lesson, Extended


Rich Sutton's Bitter Lesson (2019) observed that general methods leveraging computation beat domain-specific hand-crafted approaches in AI. The corollary we add: **general methods that leverage computation also inherit general failure modes.** The softmax attention mechanism is a general method. Its general failure mode is that it will amplify any variation—signal or noise—into a confident selection. Domain-specific physics constraints are not "hand-crafted features" in Sutton's sense. They are **external validation baselines** that are true regardless of how much computation you throw at the problem. The Zoeppritz equations are true whether you compute them with a 1919 pencil or a 2026 GPU cluster.


## 10. Conclusion: The Governor Is Not Optional


This paper extends the AVO-attention equivalence established in Essay #11 from description to prescription. The key conclusions are:



- **Transformer attention *is* a contrast amplifier.** Softmax will amplify variation into confident selection. If the variation is signal, the selection is correct. If the variation is noise, the selection is hallucination. The mechanism does not distinguish between these cases—it cannot, because it has no external referent.


- **The AVO community solved this problem forty years ago.** They did it with the Mudrock line (calibrated baseline), the fluid factor (residual computation), AVO classification (anomaly taxonomy), and—when stakes are high enough—exact Zoeppritz forward modeling (physical consistency constraint). These are not heuristics. They are the engineering controls that make contrast detection reliable.


- **The BPI-ViT architecture partially implements these controls** and demonstrates their effectiveness: physics-constrained attention produces better inversions with calibrated uncertainty. But BPI-ViT is specific to seismic data. The PCA framework generalizes the principle to any domain.


- **Every high-stakes transformer deployment needs a Mudrock line.** Medical imaging needs an anatomical atlas. Legal AI needs a precedent graph. Financial AI needs no-arbitrage conditions. Constitutional AI (arifOS) uses F1–F13 floors. Without an external baseline, the contrast amplifier will eventually amplify noise into confident falsehood. It is not a question of *if*. It is a question of *when* and *how badly*.


- **The approximation-governance tradeoff is fundamental.** The more you approximate the attention computation (linear attention, FlashAttention, sparse attention), the stronger your external governance must be. Approximation gains speed at the cost of fidelity. Governance must compensate.





**FINAL VERDICT:** A transformer without physics-constrained attention is a sports car without brakes. It will go fast. It will look impressive. And eventually, it will crash. The Zoeppritz equations are not just a physics prior for seismic inversion. They are the proof-of-concept that external, falsifiable, physical constraints can govern attention without crippling it. The arifOS constitutional floors extend this proof-of-concept to agent behavior. The principle is universal: **contrast amplification requires governance. The governor is not optional.**




## Acknowledgments


This work builds on the AVO-attention equivalence framework established in Essay #11. The author acknowledges the independent convergence of Pi-Transformer (Maleki & Pourmoazemi, 2025) and Anomaly Transformer (Xu et al., 2022, ICLR) on the same contrast-extraction primitive, without which the universality claim would be weaker. The arifOS constitutional floor architecture (F1–F13) provides the governance generalization. John Castagna, Herb Swan, George Smith, and Peter Gidlow—geophysicists who built the AVO edifice decades before transformers existed—deserve credit they will never receive from the ML community. This paper attempts to partially rectify that.


**DITEMPA BUKAN DIBERI — Forged, Not Given.**


## References



- Aki, K., & Richards, P. G. (1980). *Quantitative Seismology: Theory and Methods*. W. H. Freeman.

- Castagna, J. P., Batzle, M. L., & Eastwood, R. L. (1985). Relationships between compressional-wave and shear-wave velocities in clastic silicate rocks. *Geophysics*, 50(4), 571–581.

- Castagna, J. P., & Swan, H. W. (1997). Principles of AVO crossplotting. *The Leading Edge*, 16(4), 337–344.

- Castagna, J. P., Swan, H. W., & Foster, D. J. (1998). Framework for AVO gradient and intercept interpretation. *Geophysics*, 63(3), 948–956.

- Chen, Y., et al. (2024–2025). A Physics-aware Bayesian Vision Transformer for Seismic AVO Inversion: Towards an Embodied Structural Intelligence Framework with Structure-aware Uncertainty Modeling. *ResearchGate preprints*.

- Dao, T., Fu, D. Y., Ermon, S., Rudra, A., & Ré, C. (2022). FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness. *Advances in Neural Information Processing Systems*, 35.

- Fatti, J. L., Smith, G. C., Vail, P. J., Strauss, P. J., & Levitt, P. R. (1994). Detection of gas in sandstone reservoirs using AVO analysis: A 3-D seismic case history using the Geostack technique. *Geophysics*, 59(9), 1362–1376.

- Katharopoulos, A., Vyas, A., Pappas, N., & Fleuret, F. (2020). Transformers are RNNs: Fast Autoregressive Transformers with Linear Attention. *Proceedings of ICML 2020*. arXiv:2006.16236.

- Maleki, S., & Pourmoazemi, A. (2025). Pi-Transformer: Physics-Informed Prior Attention for Anomaly Detection in Time Series. *arXiv:2509.19985*.

- Rutherford, S. R., & Williams, R. H. (1989). Amplitude-versus-offset variations in gas sands. *Geophysics*, 54(6), 680–688.

- Shuey, R. T. (1985). A simplification of the Zoeppritz equations. *Geophysics*, 50(4), 609–614.

- Smith, G. C., & Gidlow, P. M. (1987). Weighted stacking for rock property estimation and detection of gas. *Geophysical Prospecting*, 35(9), 993–1014.

- Sutton, R. (2019). The Bitter Lesson. *Incomplete Ideas (blog)*.

- Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, Ł., & Polosukhin, I. (2017). Attention Is All You Need. *Advances in Neural Information Processing Systems*, 30.

- Xu, J., Wu, H., Wang, J., & Long, M. (2022). Anomaly Transformer: Time Series Anomaly Detection with Association Discrepancy. *International Conference on Learning Representations (ICLR)*. arXiv:2110.02642.

- Zoeppritz, K. (1919). Über Erdbebenwellen VII B. Über Reflexion und Durchgang seismischer Wellen durch Unstetigkeitsflächen. *Nachrichten von der Königlichen Gesellschaft der Wissenschaften zu Göttingen, Mathematisch-physikalische Klasse*, 66–84.

- Fazil, M. A. (2026). Contrast-Governed Anomaly Detection: A Formal Bridge between Seismic AVO and Transformer Attention. *arif-fazil.com/essays/*, Essay #11.

---

Published directly on arif-fazil.com · /words/writing/physics-constrained-attention-zoeppritz-constitutional-floor/ · DITEMPA BUKAN DIBERI
