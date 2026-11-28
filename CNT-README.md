# CNT — Cooperative Neural Training (experimental)

Natural commands:
- Luminous e LAgent, treinem isso.
- Luminous e LAgent, treinem suas habilidades até o nível mais avançado.
- Avalie Luminous e LAgent.
- Status CNT.
- Pare o treinamento cooperativo (or the stop button during a running task).

Training is bounded to three rounds by default, five maximum. The prior public subject is passed as metadata to the trainer; the three initial training examples remain fixed. The trainer must provide train, agent, render, snapshot and restore methods, and snapshot must represent a recoverable model state. No such real trainer ships with this release. Without it the command reports the limitation and does not award a score. The six separate evaluation questions are fixed, not generated automatically. They are not passed to train(), but repeated checkpoint selection can overfit them; a larger independent test set is required for real validation. Evaluation is limited to expected fact tokens and numeric answers, cannot reliably detect false statements containing those words, cannot assess originality, reasoning or tool use, and does not implement the proposed 100-point weighted rubric. Level labels reflect only this limited percentage. Never interpret them as general intelligence ratings.

The evaluation command can use a connected GGUF runtime or configured local mobile model without changing weights; it uses two sequential prompts on the same available model, not two independently trained models. Without a real model it reports no score. The report is saved in account data. Repare reinstantiates a missing coordinator but does not repair a neural model. GSA and Storage continue using their existing mechanisms; no automatic curriculum ingestion from the internet is included. No external API or real neural inference was validated in this build. All CNT adapter tests use synthetic responses.
