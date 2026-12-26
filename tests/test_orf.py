import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from orf import find_orfs, reverse_complement


class TestOrf(unittest.TestCase):
    def test_reverse_complement(self):
        self.assertEqual(reverse_complement("ATGC"), "GCAT")

    def test_forward_orf(self):
        self.assertEqual(find_orfs("ATGAAATAA", min_codons=2), [(1, 9, "+")])

    def test_reverse_orf(self):
        self.assertEqual(find_orfs("TTATTTCAT", min_codons=2), [(1, 9, "-")])


if __name__ == "__main__":
    unittest.main()
