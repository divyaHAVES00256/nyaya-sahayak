import unittest
from unittest.mock import patch

from backend.language import (
    detect_text_language,
    language_instruction,
    language_tags_for,
)
from backend.safety.caef import CAEF_THRESHOLD, evaluate_answer
from backend.speech.whisper_asr import WhisperTranscriber


class LanguageDetectionTests(unittest.TestCase):
    def test_detects_english_hindi_and_hinglish(self) -> None:
        self.assertEqual(detect_text_language("How do I file an RTI?"), "english")
        # Ensure English words like "the", "FIR", and "mere" do not falsely trigger Hinglish.
        self.assertEqual(
            detect_text_language("What is the process to file an FIR on mere suspicion?"),
            "english",
        )
        self.assertEqual(detect_text_language("RTI कैसे फाइल करें?"), "hindi")
        self.assertEqual(detect_text_language("RTI kaise file kare?"), "hinglish")
        self.assertEqual(detect_text_language("FIR likhwane ka process batao"), "hinglish")

    def test_explicit_stt_tag_overrides_ambiguous_text(self) -> None:
        self.assertEqual(
            detect_text_language("RTI process?", explicit_language="hinglish"),
            "hinglish",
        )
        self.assertEqual(
            detect_text_language("RTI process?", explicit_language="hi+en"),
            "hinglish",
        )
        # Even if STT tagged "english", strong Hinglish markers in text still classify as hinglish.
        self.assertEqual(
            detect_text_language("RTI kaise file kare?", explicit_language="english"),
            "hinglish",
        )

    def test_in_language_phrase_in_question_wins(self) -> None:
        self.assertEqual(
            detect_text_language("RTI kaise file kare? Please answer in English."),
            "english",
        )

    def test_language_tags_and_instructions(self) -> None:
        self.assertEqual(language_tags_for("hindi", "नमस्ते"), (["hi"], False))
        self.assertEqual(language_tags_for("hinglish", "RTI kaise kare"), (["hi", "en"], True))
        self.assertEqual(language_tags_for("english", "How to file"), (["en"], False))
        self.assertIn("Devanagari", language_instruction("hindi"))
        self.assertIn("Hinglish", language_instruction("hinglish"))
        self.assertIn("English", language_instruction("english"))

    def test_caef_passes_hindi_and_hinglish_answers_from_english_evidence(self) -> None:
        evidence = [
            {
                "query": "How do I file an RTI?",
                "reference_answer": "You can file an RTI application under Section 6(1) of the RTI Act, 2005.",
                "cited_act": "RTI Act 2005",
                "cited_sections": "Section 6(1)",
            }
        ]
        hindi_result = evaluate_answer(
            question="RTI कैसे फाइल करें?",
            answer="आप सूचना के अधिकार अधिनियम की Section 6(1) के तहत RTI आवेदन दाखिल कर सकते हैं।",
            evidence=evidence,
            disclaimer="General legal information, not legal advice.",
            target_language="hindi",
        )
        self.assertTrue(hindi_result.passed)
        self.assertGreaterEqual(hindi_result.score, CAEF_THRESHOLD)
        self.assertEqual(hindi_result.dimensions["language_appropriateness"], 1.0)

        hinglish_result = evaluate_answer(
            question="RTI kaise file kare?",
            answer="Aap Section 6(1) ke tahat RTI application file kar sakte hain.",
            evidence=evidence,
            disclaimer="General legal information, not legal advice.",
            target_language="hinglish",
        )
        self.assertTrue(hinglish_result.passed)
        self.assertEqual(hinglish_result.dimensions["language_appropriateness"], 1.0)

    def test_caef_rejects_urdu_script_in_answer(self) -> None:
        evidence = [
            {
                "query": "How do I file an RTI?",
                "reference_answer": "You can file an RTI application under Section 6.",
                "cited_act": "RTI Act 2005",
                "cited_sections": "Section 6",
            }
        ]
        urdu_result = evaluate_answer(
            question="RTI कैसे फाइल करें?",
            answer="آپ آر ٹی آئی دائر کر سکتے ہیں۔",
            evidence=evidence,
            disclaimer="General legal information, not legal advice.",
            target_language="hindi",
        )
        self.assertEqual(urdu_result.dimensions["language_appropriateness"], 0.0)

    def test_groq_stt_retries_with_hindi_when_urdu_is_returned(self) -> None:
        transcriber = WhisperTranscriber(groq_api_key="test-key")
        with patch.object(
            transcriber,
            "_request_groq",
            side_effect=[
                {"text": "آر ٹی آئی کیسے دائر کریں؟", "language": "ur"},
                {"text": "आरटीआई कैसे दायर करें?", "language": "hi"},
            ],
        ) as mock_req:
            result = transcriber.transcribe(b"audio-bytes")

        self.assertEqual(mock_req.call_count, 2)
        self.assertEqual(mock_req.call_args_list[0].kwargs["force_hindi"], False)
        self.assertEqual(mock_req.call_args_list[1].kwargs["force_hindi"], True)
        self.assertEqual(result["text"], "आरटीआई कैसे दायर करें?")
        self.assertEqual(result["detected_language"], "hindi")


if __name__ == "__main__":
    unittest.main()
