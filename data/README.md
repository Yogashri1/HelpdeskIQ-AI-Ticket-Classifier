# HelpdeskIQ datasets

This project uses two separate, fictional datasets with the same required schema:

- `support_tickets.csv` — 6,000 synthetic tickets used only for model training.
- `independent_test_tickets.csv` — 1,200 separately generated synthetic tickets used only for final evaluation.

Both files contain `ticket_id`, `text`, and `category`. The supported labels are `account`, `billing`, `delivery`, and `technical`.

`src/train.py` checks required columns, missing/blank values, duplicate IDs, allowed labels, and overlap between the two datasets. It stops if ticket IDs or normalized ticket descriptions are shared between training and testing.

The independent test CSV is never used by `model.fit()`. Do not use it to tune the model and then continue presenting it as an untouched final test set. Both datasets are synthetic; the result is not a real-customer benchmark.

`support_tickets_original_144_backup.csv` is retained as a backup of the small dataset originally included with the project. It is not used by the training script.
