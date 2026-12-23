"""Check the WAV formats used by the recorder and the document library."""

import unittest
from io import BytesIO

import numpy as np
from scipy.io import wavfile

from windows.wav_audio import decode_audio, pad_or_trim


def recording(rate, samples):
    data = BytesIO()
    wavfile.write(data, rate, samples)
    data.seek(0)
    return data


class WindowsAudioTests(unittest.TestCase):
    def test_browser_mono(self):
        samples = np.array([-32768, 0, 16384], dtype=np.int16)
        audio = decode_audio(recording(16000, samples))
        self.assertEqual(audio.dtype, np.float32)
        np.testing.assert_allclose(audio, [-1, 0, 0.5])

    def test_stereo_resampling(self):
        samples = np.tile(np.array([0.25, 0.75], dtype=np.float32), (44100, 1))
        audio = decode_audio(recording(44100, samples))
        self.assertEqual(audio.shape, (16000,))
        np.testing.assert_allclose(audio[100:-100], 0.5, atol=0.001)
        left, right = decode_audio(recording(44100, samples), split_stereo=True)
        np.testing.assert_allclose((left + right) / 2, audio, atol=1e-6)

    def test_unsigned_silence(self):
        samples = np.full(8000, 128, dtype=np.uint8)
        np.testing.assert_array_equal(decode_audio(recording(8000, samples)), np.zeros(16000))

    def test_encoder_window(self):
        features = np.ones((80, 1500), dtype=np.float32)
        padded = pad_or_trim(features)
        self.assertEqual(padded.shape, (80, 3000))
        self.assertFalse(padded[:, 1500:].any())
        np.testing.assert_array_equal(pad_or_trim(padded, 1500), features)
