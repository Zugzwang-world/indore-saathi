// Decodes the QR code in an image with macOS Vision and prints its payload. Report-only helper for gate P line 12.
import Foundation
import Vision
import AppKit
let path = CommandLine.arguments[1]
guard let img = NSImage(contentsOfFile: path), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { print("NOIMAGE"); exit(1) }
let req = VNDetectBarcodesRequest()
try VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
let found = (req.results ?? []).compactMap { $0.payloadStringValue }
print(found.isEmpty ? "NOQR" : found.joined(separator: "\n"))
